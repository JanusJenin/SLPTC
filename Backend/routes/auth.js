const express = require('express');
const router = express.Router();
const { User, Student, ClassObj } = require('../models');

// POST /api/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username, password }).lean();
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    req.session.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      classId: user.classId || null
    };
    res.json({ success: true, user: req.session.user });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/register
router.post('/register', async (req, res) => {
  const { fullname, email, password, role, school, classSelect } = req.body;
  if (!fullname || !email || !password || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const username = email.split('@')[0];
    const exists = await User.findOne({ $or: [{ username }, { email }] }).lean();
    if (exists) {
      return res.status(400).json({ error: 'Username or email already in use' });
    }

    const idNum = Date.now();
    const id = role === 'student' ? `STU${idNum}` :
               role === 'teacher' ? `TCH${idNum}` : 
               `ADM${idNum}`;

    let classObj = await ClassObj.findOne({ name: classSelect }).lean();
    if (!classObj) {
        classObj = await ClassObj.findOne().lean();
    }

    const newUser = {
      username,
      password,
      role,
      name: fullname,
      id,
      classId: role !== 'admin' ? classObj.id : null
    };
    await User.create(newUser);

    if (role === 'student') {
      await Student.create({
        id: newUser.id,
        firstName: fullname.split(' ')[0], 
        lastName: fullname.split(' ')[1] || '', 
        name: fullname,
        email,
        classId: newUser.classId, 
        className: classObj ? classObj.name : 'Unknown',
        profile: 'consistent', 
        enrollmentDate: new Date().toISOString().split('T')[0], 
        weeklyData: []
      });
    }

    req.session.user = {
      id: newUser.id,
      username: newUser.username,
      role: newUser.role,
      name: newUser.name,
      classId: newUser.classId
    };
    res.json({ success: true, user: req.session.user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// GET /api/me
router.get('/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json(req.session.user);
});

module.exports = router;
