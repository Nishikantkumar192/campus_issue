const mongoose = require('mongoose');
const { ISSUE_CATEGORIES } = require('../constants/enums');

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    categories: [
      {
        type: String,
        enum: Object.values(ISSUE_CATEGORIES),
      },
    ],
    leadName: {
      type: String,
      trim: true,
    },
    contactEmail: {
      type: String,
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
