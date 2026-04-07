require('dotenv').config();
const mongoose = require('mongoose');
const models = require('./models');
const lmsData = require('./data/lms-data');

const uri = process.env.MONGO_URI;

if (uri.includes('<db_password>')) {
  console.error("❌ ERROR: Please open the backend/.env file and replace <db_password> with your actual MongoDB password!");
  process.exit(1);
}

async function seed() {
  try {
    await mongoose.connect(uri);
    console.log("✅ Connected to MongoDB. Seeding database...");

    for (const Model of Object.values(models)) {
      await Model.deleteMany({});
    }
    console.log("Cleared old collections.");

    await models.User.insertMany(lmsData.USERS);
    await models.Student.insertMany(lmsData.students);
    await models.ClassObj.insertMany(lmsData.CLASSES);
    await models.Quiz.insertMany(lmsData.quizzes);
    
    let flatAttempts = [];
    for (const userId in lmsData.quizAttempts) {
      lmsData.quizAttempts[userId].forEach(a => flatAttempts.push({ userId, ...a }));
    }
    await models.QuizAttempt.insertMany(flatAttempts);

    await models.Assignment.insertMany(lmsData.assignments);

    let flatSubs = [];
    for (const userId in lmsData.assignmentSubs) {
      lmsData.assignmentSubs[userId].forEach(a => flatSubs.push({ userId, ...a }));
    }
    await models.AssignmentSub.insertMany(flatSubs);

    await models.Material.insertMany(lmsData.materials);

    let flatUsage = [];
    for (const userId in lmsData.usageData) {
      flatUsage.push({ userId, ...lmsData.usageData[userId] });
    }
    await models.UsageData.insertMany(flatUsage);

    await models.TeacherData.insertMany(lmsData.teacherData);
    await models.Message.insertMany(lmsData.messages);

    console.log("🎉 Seeding 100% complete! Mock data transferred to MongoDB!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed Error:", err);
    process.exit(1);
  }
}

seed();
