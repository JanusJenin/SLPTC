const mongoose = require('mongoose');

const SchemaOpts = { strict: false, versionKey: false };

const User = mongoose.model('User', new mongoose.Schema({}, SchemaOpts), 'users');
const Student = mongoose.model('Student', new mongoose.Schema({ id: String }, SchemaOpts), 'students');
const ClassObj = mongoose.model('Class', new mongoose.Schema({ id: String }, SchemaOpts), 'classes');
const Quiz = mongoose.model('Quiz', new mongoose.Schema({ id: String }, SchemaOpts), 'quizzes');
const QuizAttempt = mongoose.model('QuizAttempt', new mongoose.Schema({ userId: String, quizId: String }, SchemaOpts), 'quizAttempts');
const Assignment = mongoose.model('Assignment', new mongoose.Schema({ id: String }, SchemaOpts), 'assignments');
const AssignmentSub = mongoose.model('AssignmentSub', new mongoose.Schema({ userId: String, assignmentId: String }, SchemaOpts), 'assignmentSubs');
const Material = mongoose.model('Material', new mongoose.Schema({ id: String }, SchemaOpts), 'materials');
const UsageData = mongoose.model('UsageData', new mongoose.Schema({ userId: String }, SchemaOpts), 'usageData');
const TeacherData = mongoose.model('TeacherData', new mongoose.Schema({ id: String }, SchemaOpts), 'teacherData');
const Message = mongoose.model('Message', new mongoose.Schema({ id: String }, SchemaOpts), 'messages');

module.exports = {
  User, Student, ClassObj, Quiz, QuizAttempt,
  Assignment, AssignmentSub, Material, UsageData,
  TeacherData, Message
};
