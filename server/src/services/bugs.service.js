const mongoose = require('mongoose');
const Bug = require('../models/Bug');
const ProgressTransition = require('../models/ProgressTransition');
const {
  BadRequestError,
  NotFoundError,
  isTransactionUnsupportedError,
} = require('../utils/errors');

function buildBugMatchFilters(filters = {}) {
  const match = {
    deletedAt: null,
  };

  if (filters.search) {
    const escaped = String(filters.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    match.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { reporterName: { $regex: escaped, $options: 'i' } },
    ];
  }

  if (Array.isArray(filters.severity) && filters.severity.length > 0) {
    match.severity = { $in: filters.severity };
  }

  if (Array.isArray(filters.progress) && filters.progress.length > 0) {
    match.progress = { $in: filters.progress };
  }

  if (Array.isArray(filters.reporterName) && filters.reporterName.length > 0) {
    match.reporterName = { $in: filters.reporterName };
  } else if (typeof filters.reporterName === 'string' && filters.reporterName) {
    match.reporterName = filters.reporterName;
  }

  if (filters.dateRange) {
    const { start, end } = filters.dateRange;
    if (start) {
      match.dateReported = match.dateReported || {};
      match.dateReported.$gte = start;
    }
    if (end) {
      match.dateReported = match.dateReported || {};
      match.dateReported.$lte = end;
    }
  }

  return match;
}

function normalizeBugSort(sort) {
  if (!sort || typeof sort !== 'object') {
    return { dateReported: -1 };
  }

  return sort;
}

async function runWithOptionalTransaction(work, fallbackWork) {
  let session;
  try {
    session = await mongoose.startSession();
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    if (session) {
      await session.endSession().catch(() => {});
    }

    if (isTransactionUnsupportedError(error)) {
      return fallbackWork();
    }

    throw error;
  } finally {
    if (session) {
      await session.endSession().catch(() => {});
    }
  }
}

function progressDidChange(existingBug, updates) {
  if (!Object.prototype.hasOwnProperty.call(updates, 'progress')) {
    return false;
  }

  return updates.progress !== existingBug.progress;
}

async function createBug(payload) {
  const initialProgress = payload.progress || 'Not Started';
  const bugDocument = {
    title: payload.title,
    severity: payload.severity,
    progress: initialProgress,
    reporterName: payload.reporterName,
    estimatedFixHours: payload.estimatedFixHours,
    dateReported: payload.dateReported,
  };

  return runWithOptionalTransaction(
    async (session) => {
      const createdBug = await Bug.create([{ ...bugDocument }], { session });
      const bug = createdBug[0];
      await ProgressTransition.create([
        {
          bugId: bug._id,
          fromProgress: null,
          toProgress: initialProgress,
          note: null,
        },
      ], { session });
      return bug.toObject();
    },
    async () => {
      const bug = await Bug.create(bugDocument);
      try {
        await ProgressTransition.create({
          bugId: bug._id,
          fromProgress: null,
          toProgress: initialProgress,
          note: null,
        });
        return bug.toObject();
      } catch (error) {
        await Bug.deleteOne({ _id: bug._id }).catch(() => {});
        throw error;
      }
    },
  );
}

async function listBugs(filters = {}) {
  const match = buildBugMatchFilters(filters);
  const sort = normalizeBugSort(filters.sort);
  const skip = filters.skip || 0;
  const limit = filters.limit || 10;

  const [total, items] = await Promise.all([
    Bug.countDocuments(match),
    Bug.find(match).sort(sort).skip(skip).limit(limit).lean(),
  ]);

  return {
    items,
    total,
  };
}

async function getBugById(id) {
  const bug = await Bug.findOne({ _id: id, deletedAt: null }).lean();
  if (!bug) {
    throw new NotFoundError('Bug not found');
  }

  return bug;
}

async function getBugWithTransitions(id) {
  const [bug, progressTransitions] = await Promise.all([
    Bug.findOne({ _id: id, deletedAt: null }).lean(),
    ProgressTransition.find({ bugId: id }).sort({ changedAt: 1, createdAt: 1 }).lean(),
  ]);

  if (!bug) {
    throw new NotFoundError('Bug not found');
  }

  return {
    bug,
    progressTransitions,
  };
}

async function restoreBugSnapshot(originalBug) {
  await Bug.updateOne(
    { _id: originalBug._id },
    {
      $set: {
        title: originalBug.title,
        severity: originalBug.severity,
        progress: originalBug.progress,
        reporterName: originalBug.reporterName,
        estimatedFixHours: originalBug.estimatedFixHours,
        dateReported: originalBug.dateReported,
        deletedAt: originalBug.deletedAt || null,
      },
    },
    { runValidators: true },
  );
}

async function applyProgressChange({ bugId, fromProgress, toProgress, note, session = null }) {
  const transitionPayload = {
    bugId,
    fromProgress,
    toProgress,
    note: note || null,
  };

  if (session) {
    const transition = await ProgressTransition.create([transitionPayload], { session });
    return transition[0].toObject();
  }

  const transition = await ProgressTransition.create(transitionPayload);
  return transition.toObject();
}

async function updateBug(id, payload) {
  const currentBug = await Bug.findOne({ _id: id, deletedAt: null });
  if (!currentBug) {
    throw new NotFoundError('Bug not found');
  }

  const originalBug = currentBug.toObject();
  const updates = { ...payload };
  const shouldChangeProgress = progressDidChange(originalBug, updates);

  if (!shouldChangeProgress) {
    const updatedBug = await Bug.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    ).lean();
    return updatedBug;
  }

  const runUpdate = async (session) => {
    const updatedBug = await Bug.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
        session,
      },
    ).lean();

    if (!updatedBug) {
      throw new NotFoundError('Bug not found');
    }

    await applyProgressChange({
      bugId: updatedBug._id,
      fromProgress: originalBug.progress,
      toProgress: updates.progress,
      note: null,
      session,
    });

    return updatedBug;
  };

  const fallbackUpdate = async () => {
    try {
      const updatedBug = await Bug.findByIdAndUpdate(
        id,
        { $set: updates },
        {
          new: true,
          runValidators: true,
        },
      ).lean();

      if (!updatedBug) {
        throw new NotFoundError('Bug not found');
      }

      await applyProgressChange({
        bugId: updatedBug._id,
        fromProgress: originalBug.progress,
        toProgress: updates.progress,
        note: null,
      });

      return updatedBug;
    } catch (error) {
      await restoreBugSnapshot(originalBug).catch(() => {});
      throw error;
    }
  };

  return runWithOptionalTransaction(runUpdate, fallbackUpdate);
}

async function deleteBug(id) {
  const bug = await Bug.findOne({ _id: id, deletedAt: null });
  if (!bug) {
    throw new NotFoundError('Bug not found');
  }

  bug.deletedAt = new Date();
  await bug.save();
  return bug.toObject();
}

async function listProgressTransitions(bugId) {
  const bug = await Bug.findOne({ _id: bugId, deletedAt: null }).lean();
  if (!bug) {
    throw new NotFoundError('Bug not found');
  }

  return ProgressTransition.find({ bugId }).sort({ changedAt: 1, createdAt: 1 }).lean();
}

async function addProgressTransition(bugId, { toProgress, note }) {
  const bug = await Bug.findOne({ _id: bugId, deletedAt: null });
  if (!bug) {
    throw new NotFoundError('Bug not found');
  }

  if (bug.progress === toProgress) {
    throw new BadRequestError('Bug is already in the requested progress state');
  }

  const originalBug = bug.toObject();
  const runUpdate = async (session) => {
    const updatedBug = await Bug.findByIdAndUpdate(
      bugId,
      { $set: { progress: toProgress } },
      { new: true, runValidators: true, session },
    ).lean();

    if (!updatedBug) {
      throw new NotFoundError('Bug not found');
    }

    const transition = await applyProgressChange({
      bugId: updatedBug._id,
      fromProgress: originalBug.progress,
      toProgress,
      note,
      session,
    });

    return {
      bug: updatedBug,
      transition,
    };
  };

  const fallbackUpdate = async () => {
    try {
      const updatedBug = await Bug.findByIdAndUpdate(
        bugId,
        { $set: { progress: toProgress } },
        { new: true, runValidators: true },
      ).lean();

      if (!updatedBug) {
        throw new NotFoundError('Bug not found');
      }

      const transition = await applyProgressChange({
        bugId: updatedBug._id,
        fromProgress: originalBug.progress,
        toProgress,
        note,
      });

      return {
        bug: updatedBug,
        transition,
      };
    } catch (error) {
      await restoreBugSnapshot(originalBug).catch(() => {});
      throw error;
    }
  };

  return runWithOptionalTransaction(runUpdate, fallbackUpdate);
}

module.exports = {
  createBug,
  listBugs,
  getBugById,
  getBugWithTransitions,
  updateBug,
  deleteBug,
  listProgressTransitions,
  addProgressTransition,
  buildBugMatchFilters,
};
