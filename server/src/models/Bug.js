const mongoose = require('mongoose');
const { BUG_SEVERITIES, BUG_PROGRESS_STATES } = require('../utils/constants');

const bugSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    severity: {
      type: String,
      required: true,
      enum: BUG_SEVERITIES,
      index: true,
    },
    progress: {
      type: String,
      required: true,
      enum: BUG_PROGRESS_STATES,
      default: 'Not Started',
      index: true,
    },
    reporterName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    estimatedFixHours: {
      type: Number,
      required: true,
      min: 0,
    },
    dateReported: {
      type: Date,
      required: true,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

bugSchema.index({ progress: 1, severity: 1, dateReported: -1 });

bugSchema.index({ reporterName: 1, deletedAt: 1 });

bugSchema.index({ progress: 1, deletedAt: 1 });

bugSchema.index({ severity: 1, deletedAt: 1 });

bugSchema.index({ dateReported: -1, deletedAt: 1 });

const Bug = mongoose.model('Bug', bugSchema);

module.exports = Bug;
