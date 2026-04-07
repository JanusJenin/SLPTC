/**
 * Simulated LMS Data Module — Expanded
 * Students, Quizzes, Materials, Assignments, Usage, Teacher Work Data
 */

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Akash', 'Ananya', 'Arjun', 'Bhavya', 'Chitra', 'Deepak',
  'Divya', 'Esha', 'Gaurav', 'Harini', 'Ishaan', 'Jaya', 'Karan', 'Kavya',
  'Lakshmi', 'Manish', 'Meera', 'Naveen', 'Neha', 'Omkar', 'Pooja', 'Pranav',
  'Priya', 'Rahul', 'Riya', 'Rohan', 'Sakshi', 'Sanjay', 'Shreya', 'Siddharth',
  'Sneha', 'Suresh', 'Tanvi', 'Uday', 'Varun', 'Vidya', 'Vikram', 'Yamini',
  'Zara', 'Arun', 'Bharat', 'Chandra', 'Diya', 'Farhan', 'Geeta', 'Hari',
  'Isha', 'Jay', 'Kriti', 'Leela', 'Mohan', 'Nisha'
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Kumar', 'Singh', 'Reddy', 'Nair', 'Gupta', 'Joshi',
  'Menon', 'Iyer', 'Rao', 'Verma', 'Pillai', 'Das', 'Bhat', 'Desai',
  'Kapoor', 'Malhotra', 'Srinivasan', 'Chatterjee'
];

const CLASSES = [
  { id: 'CS101', name: 'Data Structures', teacher: 'Dr. Ramesh Kumar', teacherId: 'TCH001' },
  { id: 'CS102', name: 'Machine Learning', teacher: 'Prof. Sunita Sharma', teacherId: 'TCH002' },
  { id: 'CS103', name: 'Web Development', teacher: 'Dr. Anil Patel', teacherId: 'TCH003' }
];

const RESOURCES = [
  'Lecture Video', 'PDF Notes', 'Practice Quiz', 'Lab Assignment',
  'Discussion Forum', 'Code Repository', 'Reference Article', 'Tutorial'
];

// Seeded random for reproducibility
let seed = 42;
function seededRandom() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
function pick(arr) { return arr[Math.floor(seededRandom() * arr.length)]; }
function randInt(min, max) { return Math.floor(seededRandom() * (max - min + 1)) + min; }
function randFloat(min, max) { return +(seededRandom() * (max - min) + min).toFixed(2); }

const PROFILES = ['consistent', 'declining', 'irregular', 'improving', 'disengaged'];
const PROFILE_WEIGHTS = [0.30, 0.18, 0.18, 0.16, 0.18];

function pickProfile() {
  const r = seededRandom();
  let cumulative = 0;
  for (let i = 0; i < PROFILES.length; i++) {
    cumulative += PROFILE_WEIGHTS[i];
    if (r < cumulative) return PROFILES[i];
  }
  return 'consistent';
}

function generateWeeklyData(profile, week, totalWeeks) {
  const t = week / totalWeeks;
  let baseScore, baseLogins, baseTimeMinutes, baseResources, baseSubmission;

  switch (profile) {
    case 'consistent':
      baseScore = randFloat(72, 95); baseLogins = randInt(4, 7);
      baseTimeMinutes = randInt(120, 300); baseResources = randInt(5, 12);
      baseSubmission = seededRandom() > 0.05 ? 1 : 0; break;
    case 'declining':
      baseScore = randFloat(85 - t * 40, 92 - t * 35);
      baseLogins = Math.max(1, randInt(6 - Math.floor(t * 5), 7 - Math.floor(t * 4)));
      baseTimeMinutes = Math.max(15, randInt(250 - Math.floor(t * 200), 300 - Math.floor(t * 180)));
      baseResources = Math.max(1, randInt(8 - Math.floor(t * 6), 12 - Math.floor(t * 8)));
      baseSubmission = seededRandom() > (0.05 + t * 0.35) ? 1 : 0; break;
    case 'irregular':
      if (seededRandom() > 0.5) {
        baseScore = randFloat(70, 92); baseLogins = randInt(4, 7);
        baseTimeMinutes = randInt(100, 280); baseResources = randInt(4, 10); baseSubmission = 1;
      } else {
        baseScore = randFloat(30, 55); baseLogins = randInt(0, 2);
        baseTimeMinutes = randInt(5, 40); baseResources = randInt(0, 2);
        baseSubmission = seededRandom() > 0.4 ? 1 : 0;
      } break;
    case 'improving':
      baseScore = randFloat(40 + t * 35, 55 + t * 35);
      baseLogins = Math.min(7, randInt(1 + Math.floor(t * 4), 3 + Math.floor(t * 4)));
      baseTimeMinutes = Math.min(300, randInt(30 + Math.floor(t * 180), 60 + Math.floor(t * 200)));
      baseResources = Math.min(12, randInt(1 + Math.floor(t * 6), 3 + Math.floor(t * 8)));
      baseSubmission = seededRandom() > (0.35 - t * 0.3) ? 1 : 0; break;
    case 'disengaged':
      baseScore = randFloat(20, 48); baseLogins = randInt(0, 2);
      baseTimeMinutes = randInt(5, 40); baseResources = randInt(0, 3);
      baseSubmission = seededRandom() > 0.55 ? 1 : 0; break;
  }

  return {
    week: week + 1,
    quizScore: Math.max(0, Math.min(100, baseScore)),
    logins: Math.max(0, baseLogins),
    timeOnPlatformMinutes: Math.max(0, baseTimeMinutes),
    resourcesAccessed: Math.max(0, baseResources),
    assignmentSubmitted: baseSubmission,
    resourceTypes: Array.from({ length: Math.max(0, baseResources) }, () => pick(RESOURCES))
  };
}

function generateStudents() {
  const students = [];
  const usedNames = new Set();
  const TOTAL_WEEKS = 12;

  for (let i = 0; i < 54; i++) {
    let firstName, lastName, fullName;
    do {
      firstName = pick(FIRST_NAMES); lastName = pick(LAST_NAMES);
      fullName = `${firstName} ${lastName}`;
    } while (usedNames.has(fullName));
    usedNames.add(fullName);

    const profile = pickProfile();
    const classInfo = CLASSES[i % 3];
    const weeklyData = [];
    for (let w = 0; w < TOTAL_WEEKS; w++) {
      weeklyData.push(generateWeeklyData(profile, w, TOTAL_WEEKS));
    }

    students.push({
      id: `STU${String(i + 1).padStart(3, '0')}`,
      firstName, lastName, name: fullName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@university.edu`,
      classId: classInfo.id, className: classInfo.name,
      profile, enrollmentDate: '2025-08-15', weeklyData
    });
  }
  return students;
}

// ─── Quizzes ──────────────────────────────────────────────────────────────
function generateQuizzes() {
  const quizTopics = {
    CS101: [
      { title: 'Arrays & Linked Lists', topic: 'Linear Structures' },
      { title: 'Stacks & Queues', topic: 'Linear Structures' },
      { title: 'Binary Trees', topic: 'Trees' },
      { title: 'Graph Algorithms', topic: 'Graphs' },
      { title: 'Sorting Algorithms', topic: 'Sorting' }
    ],
    CS102: [
      { title: 'Linear Regression', topic: 'Supervised Learning' },
      { title: 'Decision Trees', topic: 'Classification' },
      { title: 'Neural Networks Basics', topic: 'Deep Learning' },
      { title: 'Clustering (K-Means)', topic: 'Unsupervised Learning' },
      { title: 'Model Evaluation', topic: 'Metrics' }
    ],
    CS103: [
      { title: 'HTML & CSS Fundamentals', topic: 'Frontend' },
      { title: 'JavaScript Essentials', topic: 'Frontend' },
      { title: 'React Components', topic: 'Frameworks' },
      { title: 'REST API Design', topic: 'Backend' },
      { title: 'Database Integration', topic: 'Full Stack' }
    ]
  };

  const sampleQuestions = [
    { q: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], correct: 1 },
    { q: 'Which data structure uses FIFO?', options: ['Stack', 'Queue', 'Tree', 'Graph'], correct: 1 },
    { q: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech ML', 'Hyper Transfer ML', 'None'], correct: 0 },
    { q: 'Which is a supervised learning algorithm?', options: ['K-Means', 'PCA', 'Linear Regression', 'DBSCAN'], correct: 2 },
    { q: 'What is Big-O notation used for?', options: ['Memory', 'Complexity analysis', 'Debugging', 'Testing'], correct: 1 }
  ];

  const quizzes = [];
  let qId = 1;
  for (const classId of Object.keys(quizTopics)) {
    quizTopics[classId].forEach((qt, idx) => {
      const questions = [];
      for (let i = 0; i < 5; i++) {
        const base = sampleQuestions[(idx * 5 + i) % sampleQuestions.length];
        questions.push({ id: `Q${qId}_${i + 1}`, question: base.q, options: base.options, correctIndex: base.correct });
      }
      quizzes.push({
        id: `QUIZ${String(qId).padStart(3, '0')}`,
        classId, title: qt.title, topic: qt.topic,
        questions, duration: randInt(10, 30), maxScore: 100,
        createdAt: '2025-09-01'
      });
      qId++;
    });
  }
  return quizzes;
}

// ─── Study Materials ──────────────────────────────────────────────────────
function generateMaterials() {
  const types = ['📹 Video', '📄 PDF', '📝 Article', '💻 Interactive', '🎧 Audio Lecture'];
  const materialNames = {
    CS101: ['Introduction to Arrays', 'Linked List Operations', 'Tree Traversals', 'Graph Theory Basics', 'Sorting Visualizer', 'Recursion Deep Dive', 'Dynamic Programming Guide'],
    CS102: ['ML Foundations', 'Python for ML', 'Scikit-Learn Tutorial', 'Neural Network Intro', 'Feature Engineering', 'Model Selection Guide', 'Gradient Descent Explained'],
    CS103: ['HTML5 Crash Course', 'CSS Flexbox Guide', 'JavaScript ES6+', 'React Hooks Tutorial', 'Node.js Basics', 'Express API Guide', 'MongoDB Integration']
  };

  const materials = [];
  let mId = 1;
  for (const classId of Object.keys(materialNames)) {
    materialNames[classId].forEach(name => {
      materials.push({
        id: `MAT${String(mId).padStart(3, '0')}`,
        classId, title: name,
        type: types[mId % types.length],
        duration: `${randInt(5, 45)} min`,
        uploadedBy: CLASSES.find(c => c.id === classId).teacherId,
        uploadedAt: `2025-${String(8 + Math.floor(mId / 8)).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}`,
        views: randInt(10, 150),
        verified: seededRandom() > 0.2
      });
      mId++;
    });
  }
  return materials;
}

// ─── Assignments ──────────────────────────────────────────────────────────
function generateAssignments() {
  const assignmentNames = {
    CS101: ['Implement Stack using Array', 'Binary Tree Traversal', 'Graph BFS/DFS Implementation', 'Merge Sort Analysis', 'Hash Table Design', 'Final Project - DSA'],
    CS102: ['Linear Regression on Housing Data', 'Decision Tree Classifier', 'Neural Network from Scratch', 'K-Means Clustering', 'Model Evaluation Report', 'Final Project - ML Pipeline'],
    CS103: ['Portfolio Website', 'JavaScript Calculator', 'React Todo App', 'REST API Server', 'Full Stack Blog', 'Final Project - Web App']
  };

  const assignments = [];
  let aId = 1;
  for (const classId of Object.keys(assignmentNames)) {
    assignmentNames[classId].forEach((name, idx) => {
      assignments.push({
        id: `ASG${String(aId).padStart(3, '0')}`,
        classId, title: name,
        description: `Complete the ${name.toLowerCase()} as per the guidelines provided in class.`,
        dueDate: `2025-${String(9 + Math.floor(idx / 2)).padStart(2, '0')}-${String(randInt(5, 25)).padStart(2, '0')}`,
        maxMarks: idx === 5 ? 50 : 20,
        createdBy: CLASSES.find(c => c.id === classId).teacherId
      });
      aId++;
    });
  }
  return assignments;
}

// ─── Student Quiz Attempts / Assignment Submissions (per student) ──────
function generateStudentProgress(students, quizzes, assignments) {
  const quizAttempts = {};   // { studentId: [{ quizId, score, completedAt }] }
  const assignmentSubs = {}; // { studentId: [{ assignmentId, status, grade, submittedAt }] }

  students.forEach(student => {
    const classQuizzes = quizzes.filter(q => q.classId === student.classId);
    const classAssignments = assignments.filter(a => a.classId === student.classId);

    // Quiz attempts — some completed, some pending
    quizAttempts[student.id] = classQuizzes.map((quiz, i) => {
      const completed = i < 3 || (student.profile === 'consistent' && i < 5);
      return {
        quizId: quiz.id,
        quizTitle: quiz.title,
        completed,
        score: completed ? randInt(student.profile === 'disengaged' ? 20 : 40, 100) : null,
        completedAt: completed ? `2025-${String(9 + Math.floor(i / 2)).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}` : null
      };
    });

    // Assignment submissions
    assignmentSubs[student.id] = classAssignments.map((asg, i) => {
      const submitted = student.weeklyData[Math.min(i * 2, 11)].assignmentSubmitted === 1;
      return {
        assignmentId: asg.id,
        assignmentTitle: asg.title,
        status: submitted ? 'submitted' : (i >= 4 ? 'pending' : 'late'),
        grade: submitted ? randInt(student.profile === 'disengaged' ? 5 : 10, asg.maxMarks) : null,
        submittedAt: submitted ? `2025-${String(9 + Math.floor(i / 2)).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}` : null
      };
    });
  });

  return { quizAttempts, assignmentSubs };
}

// ─── App Usage Data (30 days per student) ─────────────────────────────────
function generateUsageData(students) {
  const usage = {};
  students.forEach(student => {
    const days = [];
    for (let d = 0; d < 30; d++) {
      const base = student.profile === 'consistent' ? randInt(30, 90) :
                   student.profile === 'disengaged' ? randInt(0, 15) :
                   student.profile === 'improving' ? randInt(10 + d, 60 + d) :
                   student.profile === 'declining' ? randInt(Math.max(0, 60 - d * 2), Math.max(5, 80 - d * 2)) :
                   randInt(0, 80);
      days.push({
        day: d + 1,
        date: `2025-10-${String(d + 1).padStart(2, '0')}`,
        minutes: Math.max(0, base)
      });
    }
    usage[student.id] = {
      days,
      totalMinutes: days.reduce((s, d) => s + d.minutes, 0),
      avgMinutes: +(days.reduce((s, d) => s + d.minutes, 0) / 30).toFixed(1)
    };
  });
  return usage;
}

// ─── Teacher Work Data ────────────────────────────────────────────────────
function generateTeacherData() {
  const teachers = [
    { id: 'TCH001', name: 'Dr. Ramesh Kumar', classId: 'CS101', subject: 'Data Structures', email: 'ramesh.kumar@university.edu' },
    { id: 'TCH002', name: 'Prof. Sunita Sharma', classId: 'CS102', subject: 'Machine Learning', email: 'sunita.sharma@university.edu' },
    { id: 'TCH003', name: 'Dr. Anil Patel', classId: 'CS103', subject: 'Web Development', email: 'anil.patel@university.edu' }
  ];

  teachers.forEach(t => {
    // 30 days attendance
    const attendance = [];
    let totalHours = 0;
    for (let d = 0; d < 30; d++) {
      const dayOfWeek = (d % 7);
      const isWeekend = dayOfWeek >= 5;
      const present = isWeekend ? false : seededRandom() > 0.1;
      const hours = present ? randFloat(6, 9) : 0;
      totalHours += hours;
      attendance.push({
        day: d + 1,
        date: `2025-10-${String(d + 1).padStart(2, '0')}`,
        present,
        loginTime: present ? `${randInt(8, 9)}:${String(randInt(0, 59)).padStart(2, '0')}` : null,
        logoutTime: present ? `${randInt(16, 18)}:${String(randInt(0, 59)).padStart(2, '0')}` : null,
        hours: +hours.toFixed(1)
      });
    }
    t.attendance = attendance;
    t.totalHours = +totalHours.toFixed(1);
    t.presentDays = attendance.filter(a => a.present).length;
    t.totalWorkDays = attendance.filter((_, i) => (i % 7) < 5).length;

    // Content uploaded
    t.contentUploaded = randInt(5, 15);
    t.contentVerified = randInt(3, t.contentUploaded);
  });

  return teachers;
}

// ─── Messages Store ───────────────────────────────────────────────────────
const messages = []; // { id, from, to, fromName, toName, text, timestamp }

// ─── Demo user accounts ──────────────────────────────────────────────────
const USERS = [
  { username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User', id: 'ADM001' },
  { username: 'teacher1', password: 'teach123', role: 'teacher', name: 'Dr. Ramesh Kumar', id: 'TCH001', classId: 'CS101' },
  { username: 'teacher2', password: 'teach123', role: 'teacher', name: 'Prof. Sunita Sharma', id: 'TCH002', classId: 'CS102' },
  { username: 'teacher3', password: 'teach123', role: 'teacher', name: 'Dr. Anil Patel', id: 'TCH003', classId: 'CS103' },
  { username: 'student1', password: 'stu123', role: 'student', name: 'Aarav Sharma', id: 'STU001' },
  { username: 'student2', password: 'stu123', role: 'student', name: 'Aditi Patel', id: 'STU002' },
  { username: 'student3', password: 'stu123', role: 'student', name: 'Akash Kumar', id: 'STU003' }
];

// Generate all data
const students = generateStudents();
const quizzes = generateQuizzes();
const materials = generateMaterials();
const assignments = generateAssignments();
const { quizAttempts, assignmentSubs } = generateStudentProgress(students, quizzes, assignments);
const usageData = generateUsageData(students);
const teacherData = generateTeacherData();

module.exports = {
  students, USERS, CLASSES, RESOURCES,
  quizzes, materials, assignments,
  quizAttempts, assignmentSubs,
  usageData, teacherData, messages
};
