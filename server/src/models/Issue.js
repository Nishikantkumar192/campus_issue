const mongoose = require('mongoose');
const {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  PRIORITY_LEVELS,
  AFFECTED_SCOPES,
  ROLES,
} = require('../constants/enums');

const timelineEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    status: { type: String, enum: Object.values(ISSUE_STATUSES), required: true },
    note: { type: String, trim: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorName: { type: String, trim: true },
    actorRole: { type: String, enum: [...Object.values(ROLES), 'SYSTEM'] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const issueSchema = new mongoose.Schema(
  {
    issueKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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
      normalizedKey: { type: String, trim: true },
    },
    keywords: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: Object.values(ISSUE_STATUSES),
      default: ISSUE_STATUSES.REPORTED,
    },
    priorityLevel: {
      type: String,
      enum: Object.values(PRIORITY_LEVELS),
      default: PRIORITY_LEVELS.MEDIUM,
    },
    priorityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    priorityBreakdown: {
      safety: { type: Number, default: 0 },
      affectedUsers: { type: Number, default: 0 },
      category: { type: Number, default: 0 },
      location: { type: Number, default: 0 },
      age: { type: Number, default: 0 },
      duplicates: { type: Number, default: 0 },
    },
    safetyHazard: {
      type: Boolean,
      default: false,
    },
    affectedScope: {
      type: String,
      enum: Object.values(AFFECTED_SCOPES),
      default: AFFECTED_SCOPES.INDIVIDUAL,
    },
    assignedDepartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
    },
    assignedStaffName: {
      type: String,
      trim: true,
    },
    reportCount: {
      type: Number,
      min: 1,
      default: 1,
    },
    primaryPhotoUrl: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mergedIntoIssueId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue',
      default: null,
    },
    timeline: [timelineEntrySchema],
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

issueSchema.index({ status: 1, priorityScore: -1 });
issueSchema.index({ category: 1, 'location.building': 1, status: 1 });
issueSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Issue', issueSchema);
