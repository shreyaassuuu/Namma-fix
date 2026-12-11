const express = require('express');
const Issue = require('../models/Issue');
const User = require('../models/User');
const { auth, requireRole, wrap } = require('../middleware/auth');
const { CATEGORIES, WARDS, STATUSES, CATEGORY_DEPARTMENT } = require('../constants');

const router = express.Router();

const LIST_FIELDS = '-image -updates';

router.get(
  '/',
  wrap(async (req, res) => {
    const { status, category, ward, search, department } = req.query;
    const filter = {};
    if (status && STATUSES.includes(status)) filter.status = status;
    if (category && CATEGORIES.includes(category)) filter.category = category;
    if (ward && WARDS.includes(ward)) filter.ward = ward;
    if (department) {
      const cats = Object.keys(CATEGORY_DEPARTMENT).filter((c) => CATEGORY_DEPARTMENT[c] === department);
      filter.category = { $in: cats };
    }
    if (search) filter.title = { $regex: String(search).slice(0, 80), $options: 'i' };
    const issues = await Issue.find(filter)
      .select(LIST_FIELDS)
      .populate('reporter', 'name')
      .populate('assignedTo', 'name department')
      .sort({ createdAt: -1 })
      .limit(120);
    res.json({ issues });
  })
);

router.get(
  '/mine',
  auth,
  wrap(async (req, res) => {
    const issues = await Issue.find({ reporter: req.user._id })
      .select(LIST_FIELDS)
      .populate('reporter', 'name')
      .populate('assignedTo', 'name department')
      .sort({ createdAt: -1 });
    res.json({ issues });
  })
);

router.get(
  '/:id',
  wrap(async (req, res) => {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name department');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json({ issue });
  })
);

router.post(
  '/',
  auth,
  wrap(async (req, res) => {
    const { title, description, category, ward, landmark, image, location } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Title and description are required' });
    if (!CATEGORIES.includes(category)) return res.status(400).json({ message: 'Please choose a valid category' });
    if (!WARDS.includes(ward)) return res.status(400).json({ message: 'Please choose a valid ward' });
    if (image && image.length > 3 * 1024 * 1024) {
      return res.status(400).json({ message: 'Photo is too large. Please use an image under 2 MB.' });
    }
    const issue = await Issue.create({
      title,
      description,
      category,
      ward,
      landmark: landmark || '',
      image: image || '',
      location: location && location.lat && location.lng ? location : undefined,
      reporter: req.user._id,
      updates: [{ status: 'Open', note: 'Issue reported', byName: req.user.name, byRole: req.user.role }]
    });
    res.status(201).json({ issue });
  })
);

router.post(
  '/:id/upvote',
  auth,
  wrap(async (req, res) => {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    const uid = req.user._id;
    const idx = issue.upvotes.findIndex((u) => u.equals(uid));
    if (idx >= 0) issue.upvotes.splice(idx, 1);
    else issue.upvotes.push(uid);
    await issue.save();
    res.json({ upvotes: issue.upvotes.length, upvoted: idx < 0 });
  })
);

router.patch(
  '/:id/status',
  auth,
  requireRole('official', 'admin'),
  wrap(async (req, res) => {
    const { status, note } = req.body;
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (req.user.role === 'official') {
      const dept = CATEGORY_DEPARTMENT[issue.category];
      const assigned = issue.assignedTo && issue.assignedTo.equals(req.user._id);
      if (dept !== req.user.department && !assigned) {
        return res.status(403).json({ message: 'This issue belongs to another department' });
      }
    }
    issue.status = status;
    issue.updates.push({ status, note: note || '', byName: req.user.name, byRole: req.user.role });
    await issue.save();
    const populated = await Issue.findById(issue._id)
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name department');
    res.json({ issue: populated });
  })
);

router.patch(
  '/:id/assign',
  auth,
  requireRole('admin'),
  wrap(async (req, res) => {
    const { officialId } = req.body;
    const official = await User.findById(officialId);
    if (!official || official.role !== 'official') {
      return res.status(400).json({ message: 'Please select a valid official' });
    }
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    issue.assignedTo = official._id;
    issue.updates.push({
      status: issue.status,
      note: `Assigned to ${official.name} (${official.department})`,
      byName: req.user.name,
      byRole: req.user.role
    });
    await issue.save();
    const populated = await Issue.findById(issue._id)
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name department');
    res.json({ issue: populated });
  })
);

router.delete(
  '/:id',
  auth,
  wrap(async (req, res) => {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    const isOwner = issue.reporter.equals(req.user._id);
    const canDelete = req.user.role === 'admin' || (isOwner && issue.status === 'Open');
    if (!canDelete) {
      return res.status(403).json({ message: 'Only admins, or the reporter while the issue is still Open, can delete it' });
    }
    await issue.deleteOne();
    res.json({ message: 'Issue deleted' });
  })
);

module.exports = router;