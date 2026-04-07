/**
 * SLPCT — Express Server
 */
const express = require('express');
const session = require('express-session');
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: true,
  credentials: true
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(__dirname + '/uploads'));

// Sessions
app.use(session({
  secret: 'slpct-secret-key-2025',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

const path = require('path');

// API routes
app.use('/api', authRoutes);
app.use('/api', apiRoutes);

// Serve Frontend
app.use(express.static(path.join(__dirname, '../Frontend')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../Frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`\n  🎓 SLPCT Server running at http://localhost:${PORT}\n`);
  console.log('  Demo Accounts:');
  console.log('  ─────────────────────────────────────');
  console.log('  Admin:    admin / admin123');
  console.log('  Teacher:  teacher1 / teach123');
  console.log('  Student:  student1 / stu123');
  console.log('  ─────────────────────────────────────\n');
});

// MongoDB Connection
if (process.env.MONGO_URI && !process.env.MONGO_URI.includes('<db_password>')) {
  mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log("  🍃 Connected to MongoDB via Mongoose!\n");
  }).catch(err => {
    console.error("  ❌ MongoDB Connection Error:", err);
  });
} else {
  console.log("  ⚠️  WARNING: MongoDB NOT connected. Check .env password.\n");
}
