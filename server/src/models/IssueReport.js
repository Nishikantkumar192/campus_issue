const mongoose = require('mongoose');
const { ISSUE_CATEGORIES, REPORT_LINK_TYPES } = require('../constants/enums');

const issueReportSchema = new mongoose.Schema(
  {
    issueId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue',
      required: true,
    },
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: Object.values(ISSUE_CATEGORIES),
      required: true,
    },
    location: {
      locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
      building: { type: String, required: true, trim: true },
      floor: { type: String, required: true, trim: true },
      roomOrArea: { type: String, required: true, trim: true },
    },
    photoUrl: {
      type: String,
      trim: true,
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
    linkType: {
      type: String,
      enum: Object.values(REPORT_LINK_TYPES),
      default: REPORT_LINK_TYPES.ORIGINAL,
    },
    similarityScore: {
      type: Number,
      min: 0,
      max: 1,
    },
  },
  { timestamps: true }
);

issueReportSchema.index({ issueId: 1, createdAt: 1 });
issueReportSchema.index({ reporterId: 1, createdAt: -1 });

module.exports = mongoose.model('IssueReport', issueReportSchema);
