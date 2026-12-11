const express = require('express');
const Issue = require('../models/Issue');
const User = require('../models/User');
const { auth, wrap } = require('../middleware/auth');

const router = express.Router();

router.get(
  '/',
  auth,
  wrap(async (req, res) => {
    const [total, byStatus, byCategory, byWard, recent, userCounts] = await Promise.all([
      Issue.countDocuments(),
      Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Issue.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Issue.aggregate([{ $group: { _id: '$ward', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
      Issue.find().select('-image -updates').populate('reporter', 'name').sort({ createdAt: -1 }).limit(6),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }])
    ]);
    const statusMap = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
    res.json({
      total,
      open: (statusMap['Open'] || 0) + (statusMap['Acknowledged'] || 0) + (statusMap['In Progress'] || 0),
      resolved: statusMap['Resolved'] || 0,
      byStatus,
      byCategory,
      byWard,
      recent,
      users: Object.fromEntries(userCounts.map((u) => [u._id, u.count]))
    });
  })
);

module.exports = router;