const mongoose = require('mongoose');
const { LOCATION_TYPES } = require('../constants/enums');

const locationSchema = new mongoose.Schema(
  {
    building: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(LOCATION_TYPES),
      required: true,
    },
    criticalityWeight: {
      type: Number,
      min: 1,
      max: 20,
      default: 10,
    },
    floors: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  { timestamps: true }
);

locationSchema.index({ building: 1 });

module.exports = mongoose.model('Location', locationSchema);
