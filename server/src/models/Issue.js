const mongoose = require('mongoose');
const { CATEGORIES, WARDS, STATUSES } = require('../constants');

const updateSchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES },
    note: { type: String, default: '' },
    byName: { type: String, required: true },
    byRole: { type: String, required: true },
    at: { type: Date, default: Date.now }
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, maxlength: 4000 },
    category: { type: String, enum: CATEGORIES, required: true },
    ward: { type: String, enum: WARDS, required: true },
    landmark: { type: String, default: '' },
    image: { type: String, default: '' },
    location: {
      lat: { type: Number },
      lng: { type: Number }
    },
    status: { type: String, enum: STATUSES, default: 'Open' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    updates: [updateSchema]
  },
  { timestamps: true }
);

issueSchema.index({ category: 1, status: 1 });
issueSchema.index({ ward: 1 });
issueSchema.index({ reporter: 1 });

module.exports = mongoose.model('Issue', issueSchema);