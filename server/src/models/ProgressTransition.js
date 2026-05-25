const mongoose = require('mongoose');
const { BUG_PROGRESS_STATES } = require('../utils/constants');

const progressTransitionSchema = new mongoose.Schema(
  {
    bugId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bug',
      required: true,
      index: true,
    },
    fromProgress: {
      type: String,
      enum: BUG_PROGRESS_STATES,
      default: null,
    },
    toProgress: {
      type: String,
      required: true,
      enum: BUG_PROGRESS_STATES,
    },
    note: {
      type: String,
      trim: true,
      default: null,
    },
    changedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

progressTransitionSchema.index({ bugId: 1, changedAt: 1 });

const ProgressTransition = mongoose.model('ProgressTransition', progressTransitionSchema);

module.exports = ProgressTransition;
