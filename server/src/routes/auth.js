const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, auth, wrap } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  wrap(async (req, res) => {
    const { name, email, password, ward } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: 'An account with this email already exists' });

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: 'citizen',
      ward: ward || ''
    });
    res.status(201).json({ token: signToken(user), user: user.toSafeJSON() });
  })
);

router.post(
  '/login',
  wrap(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.active) return res.status(403).json({ message: 'This account has been deactivated by an admin' });
    res.json({ token: signToken(user), user: user.toSafeJSON() });
  })
);

router.get('/me', auth, (req, res) => res.json({ user: req.user.toSafeJSON() }));

module.exports = router;