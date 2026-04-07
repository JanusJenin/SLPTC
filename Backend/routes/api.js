const express = require('express');
const router = express.Router();
const { Student, ClassObj, Quiz, Material, Assignment, QuizAttempt, AssignmentSub, UsageData, TeacherData, Message } = require('../models');
const { analyzeStudent, analyzeAllStudents, getClassSummary } = require('../ml/analyzer');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, req.session.user.id + '-' + req.params.id + '-' + uniqueSuffix + '-' + file.originalname)
  }
});
const upload = multer({ storage: storage });

async function updateWeeklyData(userId, metrics) {
  const student = await Student.findOne({ id: userId }).lean();
  if (!student) return;
  if (!student.weeklyData) student.weeklyData = [];
  
  if (student.weeklyData.length === 0) {
    student.weeklyData.push({
      week: 1,
      quizScore: metrics.quizScore || 0,
      logins: 2,
      timeOnPlatformMinutes: 45,
      resourcesAccessed: 2,
      assignmentSubmitted: metrics.assignmentSubmitted || false
    });
  } else {
    const last = student.weeklyData[student.weeklyData.length - 1];
    if (metrics.quizScore !== undefined) {
      last.quizScore = last.quizScore > 0 ? (last.quizScore + metrics.quizScore) / 2 : metrics.quizScore;
    }
    if (metrics.assignmentSubmitted !== undefined) {
      last.assignmentSubmitted = metrics.assignmentSubmitted;
    }
  }
  await Student.updateOne({ id: userId }, { $set: { weeklyData: student.weeklyData } });
}

let dismissedAlerts = new Set();
async function getAlerts() {
  const students = await Student.find().lean();
  const analyses = analyzeAllStudents(students);
  let alerts = analyses
    .filter(a => a.risk.riskLevel === 'High' || a.risk.riskLevel === 'Medium')
    .map(a => {
      const altId = `ALT_${a.studentId}`;
      return {
        id: altId,
        studentId: a.studentId, studentName: a.studentName,
        className: a.className, classId: a.classId,
        riskLevel: a.risk.riskLevel, riskColor: a.risk.riskColor,
        consistencyScore: a.consistency.consistencyScore,
        engagementScore: a.engagement.overall,
        trend: a.trend.direction,
        topAnomaly: a.anomalies.length > 0 ? a.anomalies[0].detail : 'General inconsistency detected',
        dismissed: dismissedAlerts.has(altId),
        createdAt: new Date().toISOString()
      };
    });
  return alerts;
}

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}
router.use(requireAuth);

router.get('/students', async (req, res) => {
  const user = req.session.user;
  const students = await Student.find().lean();
  const analyses = analyzeAllStudents(students);
  
  let filtered = analyses;
  if (user.role === 'teacher' && user.classId) filtered = analyses.filter(a => a.classId === user.classId);
  else if (user.role === 'student') filtered = analyses.filter(a => a.studentId === user.id);

  const list = filtered.map(a => ({
    id: a.studentId, name: a.studentName, className: a.className, classId: a.classId,
    riskLevel: a.risk.riskLevel, riskColor: a.risk.riskColor,
    consistencyScore: a.consistency.consistencyScore,
    engagementScore: a.engagement.overall,
    avgQuizScore: a.engagement.avgQuizScore, trend: a.trend.direction
  }));
  res.json(list);
});

router.get('/students/:id', async (req, res) => {
  const student = await Student.findOne({ id: req.params.id }).lean();
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(analyzeStudent(student));
});

router.get('/students/:id/analysis', async (req, res) => {
  const student = await Student.findOne({ id: req.params.id }).lean();
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(analyzeStudent(student));
});

router.get('/dashboard/overview', async (req, res) => {
  const user = req.session.user;
  const students = await Student.find().lean();
  const CLASSES = await ClassObj.find().lean();
  const analyses = analyzeAllStudents(students);

  if (user.role === 'admin') {
    const overall = getClassSummary(analyses, null);
    const byClass = CLASSES.map(c => ({ ...c, summary: getClassSummary(analyses, c.id) }));
    res.json({ overall, classes: byClass, totalClasses: CLASSES.length });
  } else if (user.role === 'teacher') {
    const classSummary = getClassSummary(analyses, user.classId);
    const classStudents = analyses.filter(a => a.classId === user.classId).map(a => ({
      id: a.studentId, name: a.studentName,
      riskLevel: a.risk.riskLevel, riskColor: a.risk.riskColor,
      consistencyScore: a.consistency.consistencyScore,
      engagementScore: a.engagement.overall,
      avgQuizScore: a.engagement.avgQuizScore, trend: a.trend.direction
    }));
    const classInfo = CLASSES.find(c => c.id === user.classId);
    res.json({ classSummary, students: classStudents, classInfo });
  } else if (user.role === 'student') {
    const analysis = analyses.find(a => a.studentId === user.id);
    if (!analysis) return res.status(404).json({ error: 'Student data not found' });
    res.json(analysis);
  }
});

router.get('/alerts', async (req, res) => {
  const user = req.session.user;
  let allAlerts = await getAlerts();
  if (user.role === 'teacher' && user.classId) allAlerts = allAlerts.filter(a => a.classId === user.classId);
  res.json(allAlerts.filter(a => !a.dismissed));
});

router.post('/alerts/:id/dismiss', async (req, res) => {
  dismissedAlerts.add(req.params.id);
  res.json({ success: true });
});

router.get('/classes', async (req, res) => {
  res.json(await ClassObj.find().lean());
});

router.get('/quizzes', async (req, res) => {
  const user = req.session.user;
  const student = await Student.findOne({ id: user.id }).lean();
  if (!student) return res.json([]);

  const classQuizzes = await Quiz.find({ classId: student.classId }).lean();
  const attempts = await QuizAttempt.find({ userId: user.id }).lean();

  const list = classQuizzes.map(q => {
    const attempt = attempts.find(a => a.quizId === q.id);
    return {
      id: q.id, title: q.title, topic: q.topic,
      questionCount: q.questions.length, duration: q.duration,
      maxScore: q.maxScore,
      completed: attempt ? attempt.completed : false,
      score: attempt ? attempt.score : null,
      completedAt: attempt ? attempt.completedAt : null
    };
  });
  res.json(list);
});

router.get('/quizzes/:id', async (req, res) => {
  const quiz = await Quiz.findOne({ id: req.params.id }).lean();
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  const safe = {
    ...quiz,
    questions: quiz.questions.map(q => ({
      id: q.id, question: q.question, options: q.options
    }))
  };
  res.json(safe);
});

router.post('/quizzes/:id/submit', async (req, res) => {
  const user = req.session.user;
  const quiz = await Quiz.findOne({ id: req.params.id }).lean();
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const { answers } = req.body;
  let correct = 0;
  quiz.questions.forEach(q => {
    if (answers && answers[q.id] === q.correctIndex) correct++;
  });
  const score = Math.round((correct / quiz.questions.length) * 100);

  const existing = await QuizAttempt.findOne({ userId: user.id, quizId: quiz.id }).lean();
  if (existing) {
    await QuizAttempt.updateOne(
      { userId: user.id, quizId: quiz.id },
      { $set: { completed: true, score, completedAt: new Date().toISOString().split('T')[0] } }
    );
  } else {
    await QuizAttempt.create({
      userId: user.id, quizId: quiz.id, quizTitle: quiz.title,
      completed: true, score, completedAt: new Date().toISOString().split('T')[0]
    });
  }

  await updateWeeklyData(user.id, { quizScore: score });
  res.json({ score, correct, total: quiz.questions.length });
});

router.get('/materials', async (req, res) => {
  const user = req.session.user;
  const student = await Student.findOne({ id: user.id }).lean();
  if (!student) return res.json([]);
  res.json(await Material.find({ classId: student.classId }).lean());
});

router.get('/assignments', async (req, res) => {
  const user = req.session.user;
  const student = await Student.findOne({ id: user.id }).lean();
  if (!student) return res.json([]);

  const classAsgns = await Assignment.find({ classId: student.classId }).lean();
  const subs = await AssignmentSub.find({ userId: user.id }).lean();

  const list = classAsgns.map(a => {
    const sub = subs.find(s => s.assignmentId === a.id);
    return {
      ...a,
      status: sub ? sub.status : 'pending',
      grade: sub ? sub.grade : null,
      submittedAt: sub ? sub.submittedAt : null
    };
  });
  res.json(list);
});

router.post('/assignments/:id/upload', upload.single('file'), async (req, res) => {
  const user = req.session.user;
  const asg = await Assignment.findOne({ id: req.params.id }).lean();
  if (!asg) return res.status(404).json({ error: 'Assignment not found' });

  const existing = await AssignmentSub.findOne({ userId: user.id, assignmentId: asg.id }).lean();
  const grade = existing ? existing.grade : (Math.floor(Math.random() * (asg.maxMarks - 8)) + 8);
  const fileName = req.file ? req.file.filename : 'unknown';

  if (existing) {
    await AssignmentSub.updateOne(
      { userId: user.id, assignmentId: asg.id },
      { $set: { status: 'submitted', grade, fileName, submittedAt: new Date().toISOString().split('T')[0] } }
    );
  } else {
    await AssignmentSub.create({
      userId: user.id, assignmentId: asg.id, assignmentTitle: asg.title,
      status: 'submitted', grade, fileName, submittedAt: new Date().toISOString().split('T')[0]
    });
  }
  
  await updateWeeklyData(user.id, { assignmentSubmitted: true });
  res.json({ success: true, grade, fileName });
});

router.delete('/assignments/:id/submission', async (req, res) => {
  const user = req.session.user;
  await AssignmentSub.deleteOne({ userId: user.id, assignmentId: req.params.id });
  await updateWeeklyData(user.id, { assignmentSubmitted: false });
  res.json({ success: true });
});

router.get('/teacher/assignments/submissions', async (req, res) => {
  const user = req.session.user;
  if(user.role !== 'teacher') return res.status(403).json({error: 'Forbidden'});
  
  const classAsgns = await Assignment.find({ classId: user.classId }).lean();
  const classAsgIds = classAsgns.map(a => a.id);
  
  const allSubsData = await AssignmentSub.find({ assignmentId: { $in: classAsgIds }, fileName: { $exists: true } }).lean();
  
  const allSubs = [];
  for(const sub of allSubsData) {
    const student = await Student.findOne({ id: sub.userId }).lean();
    allSubs.push({
      studentId: sub.userId,
      studentName: student ? student.name : 'Unknown',
      ...sub
    });
  }
  res.json(allSubs);
});

router.get('/usage', async (req, res) => {
  const user = req.session.user;
  const data = await UsageData.findOne({ userId: user.id }).lean();
  res.json(data || { days: [], totalMinutes: 0, avgMinutes: 0 });
});

router.post('/teacher/message', async (req, res) => {
  const user = req.session.user;
  if (user.role !== 'teacher' && user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

  const { studentId, text } = req.body;
  const student = await Student.findOne({ id: studentId }).lean();
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const msgCount = await Message.countDocuments();
  const msg = {
    id: `MSG${String(msgCount + 1).padStart(3, '0')}`,
    from: user.id, fromName: user.name,
    to: studentId, toName: student.name,
    text, timestamp: new Date().toISOString()
  };
  await Message.create(msg);
  res.json(msg);
});

router.get('/messages', async (req, res) => {
  const user = req.session.user;
  if (user.role === 'student') {
    res.json(await Message.find({ to: user.id }).lean());
  } else if (user.role === 'teacher') {
    res.json(await Message.find({ from: user.id }).lean());
  } else {
    res.json(await Message.find().lean());
  }
});

router.get('/admin/teachers', async (req, res) => {
  res.json(await TeacherData.find().lean());
});

router.get('/admin/content', async (req, res) => {
  const tData = await TeacherData.find().lean();
  const mData = await Material.find().lean();
  
  const byTeacher = tData.map(t => {
    const tMats = mData.filter(m => m.uploadedBy === t.id);
    return {
      teacherId: t.id, teacherName: t.name, subject: t.subject,
      materials: tMats,
      totalUploaded: tMats.length,
      totalVerified: tMats.filter(m => m.verified).length
    };
  });
  res.json(byTeacher);
});

router.get('/admin/subjects', async (req, res) => {
  const tData = await TeacherData.find().lean();
  const studentsData = await Student.find().lean();
  
  const subjects = tData.map(t => ({
    teacherId: t.id, teacherName: t.name,
    classId: t.classId, subject: t.subject,
    studentCount: studentsData.filter(s => s.classId === t.classId).length
  }));
  res.json(subjects);
});

router.get('/admin/pass-percentage', async (req, res) => {
  const tData = await TeacherData.find().lean();
  const students = await Student.find().lean();
  const analyses = analyzeAllStudents(students);
  
  const result = tData.map(t => {
    const classStudents = analyses.filter(a => a.classId === t.classId);
    const passed = classStudents.filter(a => a.engagement.avgQuizScore >= 50).length;
    const total = classStudents.length;
    return {
      teacherId: t.id, teacherName: t.name, subject: t.subject,
      classId: t.classId, totalStudents: total,
      passedStudents: passed,
      passPercentage: total > 0 ? +((passed / total) * 100).toFixed(1) : 0
    };
  });
  res.json(result);
});

module.exports = router;
