const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { auth, requireRole, wrap } = require('../middleware/auth');

const router = express.Router();

router.use(auth, requireRole('admin'));

router.get(
  '/',
  wrap(async (req, res) => {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  })
);

router.post(
  '/',
  wrap(async (req, res) => {
    const { name, email, password, role, department, ward } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (!['citizen', 'official', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    if (role === 'official' && !department) return res.status(400).json({ message: 'Officials must have a department' });
    const existing = await User.findOne({ email: String(email).toLowerCase() });
    if (existing) return res.status(409).json({ message: 'An account with this email already exists' });
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role,
      department: department || '',
      ward: ward || ''
    });
    res.status(201).json({ user: user.toSafeJSON() });
  })
);

router.patch(
  '/:id',
  wrap(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user._id.equals(req.user._id) && (req.body.active === false || (req.body.role && req.body.role !== 'admin'))) {
      return res.status(400).json({ message: 'You cannot deactivate or demote your own admin account' });
    }
    const { role, department, ward, active } = req.body;
    if (role && ['citizen', 'official', 'admin'].includes(role)) user.role = role;
    if (department !== undefined) user.department = department;
    if (ward !== undefined) user.ward = ward;
    if (active !== undefined) user.active = !!active;
    await user.save();
    res.json({ user: user.toSafeJSON() });
  })
);

module.exports = router;