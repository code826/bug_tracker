const Bug = require('../models/Bug');
const ProgressTransition = require('../models/ProgressTransition');
const {
  BUG_SEVERITIES,
  BUG_PROGRESS_STATES,
  DEFAULT_RECENT_ACTIVITY_LIMIT,
  DEFAULT_RECENT_DAYS,
  DEFAULT_WEEKLY_RANGE_WEEKS,
  PROGRESS_INDEX,
} = require('../utils/constants');
const { BadRequestError } = require('../utils/errors');
const { daysBetween, toStartOfDay, toEndOfDay, parseDateRange } = require('../utils/dates');

function roundToTwoDecimals(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(value * 100) / 100;
}

async function getSeverityDistribution() {
  const aggregated = await Bug.aggregate([
    {
      $match: {
        deletedAt: null,
      },
    },
    {
      $group: {
        _id: '$severity',
        count: {
          $sum: 1,
        },
      },
    },
  ]);

  const counts = new Map(aggregated.map((item) => [item._id, item.count]));
  return BUG_SEVERITIES.map((severity) => ({
    severity,
    count: counts.get(severity) || 0,
  }));
}

async function getProgressDistribution() {
  const aggregated = await Bug.aggregate([
    {
      $match: {
        deletedAt: null,
      },
    },
    {
      $group: {
        _id: '$progress',
        count: {
          $sum: 1,
        },
      },
    },
  ]);

  const counts = new Map(aggregated.map((item) => [item._id, item.count]));
  return BUG_PROGRESS_STATES.map((progress) => ({
    progress,
    count: counts.get(progress) || 0,
  }));
}

function groupAgeByField(items, bucketField) {
  const grouped = new Map();
  const now = new Date();

  for (const item of items) {
    const bucketValue = item[bucketField];
    if (!bucketValue) {
      continue;
    }

    const ageDays = daysBetween(new Date(item.dateReported), now);
    const current = grouped.get(bucketValue) || {
      bucket: bucketValue,
      averageAgeDays: 0,
      maxAgeDays: 0,
      totalAgeDays: 0,
      count: 0,
    };

    current.totalAgeDays += ageDays;
    current.count += 1;
    current.maxAgeDays = Math.max(current.maxAgeDays, ageDays);
    grouped.set(bucketValue, current);
  }

  return grouped;
}

async function getAging(bucket = 'progress') {
  if (bucket !== 'progress' && bucket !== 'severity') {
    throw new BadRequestError('bucket must be either progress or severity');
  }

  const docs = await Bug.find({ deletedAt: null })
    .select({
      dateReported: 1,
      [bucket]: 1,
    })
    .lean();

  const grouped = groupAgeByField(docs, bucket);
  const orderedValues = bucket === 'progress' ? BUG_PROGRESS_STATES : BUG_SEVERITIES;

  return orderedValues.map((value) => {
    const entry = grouped.get(value);
    if (!entry) {
      return {
        bucket: value,
        averageAgeDays: 0,
        maxAgeDays: 0,
        count: 0,
      };
    }

    return {
      bucket: value,
      averageAgeDays: roundToTwoDecimals(entry.totalAgeDays / entry.count),
      maxAgeDays: roundToTwoDecimals(entry.maxAgeDays),
      count: entry.count,
    };
  });
}

async function getRecentActivity(limit = DEFAULT_RECENT_ACTIVITY_LIMIT) {
  const parsedLimit = Math.min(Math.max(Number.parseInt(limit, 10) || DEFAULT_RECENT_ACTIVITY_LIMIT, 1), 100);

  const items = await ProgressTransition.aggregate([
    {
      $lookup: {
        from: Bug.collection.name,
        localField: 'bugId',
        foreignField: '_id',
        as: 'bug',
      },
    },
    {
      $unwind: '$bug',
    },
    {
      $match: {
        'bug.deletedAt': null,
      },
    },
    {
      $sort: {
        changedAt: -1,
        createdAt: -1,
      },
    },
    {
      $limit: parsedLimit,
    },
    {
      $project: {
        bugId: 1,
        fromProgress: 1,
        toProgress: 1,
        note: 1,
        changedAt: 1,
        bugTitle: '$bug.title',
        reporterName: '$bug.reporterName',
      },
    },
  ]);

  return items;
}

function getWeekStart(date) {
  const normalized = new Date(date);
  normalized.setUTCHours(0, 0, 0, 0);
  const day = normalized.getUTCDay();
  const diff = (day + 6) % 7;
  normalized.setUTCDate(normalized.getUTCDate() - diff);
  return normalized;
}

function buildWeekKey(date) {
  return getWeekStart(date).toISOString().slice(0, 10);
}

async function getWeeklySeverity(dateRange) {
  const parsedRange = dateRange ? parseDateRange(dateRange) : null;
  const end = parsedRange?.end ? toEndOfDay(parsedRange.end) : new Date();
  const start = parsedRange?.start
    ? toStartOfDay(parsedRange.start)
    : new Date(end.getTime() - DEFAULT_WEEKLY_RANGE_WEEKS * 7 * 24 * 60 * 60 * 1000);

  const docs = await Bug.find({
    deletedAt: null,
    dateReported: {
      $gte: start,
      $lte: end,
    },
  })
    .select({
      dateReported: 1,
      severity: 1,
    })
    .lean();

  const weeks = new Map();
  for (const doc of docs) {
    const rawWeekStart = getWeekStart(doc.dateReported);
    const weekStart = rawWeekStart < start ? start : rawWeekStart;
    const rawWeekEnd = new Date(rawWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
    const weekEnd = rawWeekEnd > end ? end : rawWeekEnd;
    const weekKey = buildWeekKey(rawWeekStart);
    
    const entry = weeks.get(weekKey) || {
      weekStart: weekStart.toISOString(),
      weekEnd: toEndOfDay(weekEnd).toISOString(),
      total: 0,
      severityCounts: BUG_SEVERITIES.reduce((counts, severity) => {
        counts[severity] = 0;
        return counts;
      }, {}),
    };

    entry.total += 1;
    entry.severityCounts[doc.severity] += 1;
    weeks.set(weekKey, entry);
  }

  return [...weeks.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([, entry]) => entry);
}

async function getFunnel() {
  const distribution = await getProgressDistribution();
  return distribution
    .sort((left, right) => PROGRESS_INDEX[left.progress] - PROGRESS_INDEX[right.progress])
    .map((item) => ({
      progress: item.progress,
      count: item.count,
    }));
}

async function getSummary() {
  const threshold = new Date(Date.now() - DEFAULT_RECENT_DAYS * 24 * 60 * 60 * 1000);

  const [baseMetrics, activeBugDates, activeTransitions, severityDistribution, progressDistribution] = await Promise.all([
    Bug.aggregate([
      {
        $match: {
          deletedAt: null,
        },
      },
      {
        $group: {
          _id: null,
          totalBugs: { $sum: 1 },
          totalLiveBugs: {
            $sum: {
              $cond: [{ $eq: ['$progress', 'Live'] }, 1, 0],
            },
          },
          criticalCount: {
            $sum: {
              $cond: [{ $eq: ['$severity', 'Critical'] }, 1, 0],
            },
          },
          averageEstimatedFixHours: { $avg: '$estimatedFixHours' },
        },
      },
    ]),
    Bug.find({ deletedAt: null }).select({ dateReported: 1 }).lean(),
    ProgressTransition.aggregate([
      {
        $lookup: {
          from: Bug.collection.name,
          localField: 'bugId',
          foreignField: '_id',
          as: 'bug',
        },
      },
      {
        $unwind: '$bug',
      },
      {
        $match: {
          'bug.deletedAt': null,
        },
      },
      {
        $sort: {
          changedAt: 1,
          createdAt: 1,
        },
      },
      {
        $project: {
          bugId: 1,
          fromProgress: 1,
          toProgress: 1,
          changedAt: 1,
        },
      },
    ]),
    getSeverityDistribution(),
    getProgressDistribution(),
  ]);

  const totalBugs = baseMetrics[0]?.totalBugs || 0;
  const totalLiveBugs = baseMetrics[0]?.totalLiveBugs || 0;
  const criticalCount = baseMetrics[0]?.criticalCount || 0;
  const averageEstimatedFixHours = roundToTwoDecimals(baseMetrics[0]?.averageEstimatedFixHours || 0);

  const ageDays = activeBugDates.map((bug) => daysBetween(new Date(bug.dateReported), new Date()));
  const averageAgeDays = ageDays.length
    ? roundToTwoDecimals(ageDays.reduce((sum, value) => sum + value, 0) / ageDays.length)
    : 0;

  const recentTransitionCount = activeTransitions.filter((transition) => new Date(transition.changedAt) >= threshold).length;

  const transitionsByBug = new Map();
  for (const transition of activeTransitions) {
    const key = String(transition.bugId);
    const bucket = transitionsByBug.get(key) || [];
    bucket.push(transition);
    transitionsByBug.set(key, bucket);
  }

  const leadTimes = [];
  for (const transitions of transitionsByBug.values()) {
    let inDevelopmentAt = null;
    for (const transition of transitions) {
      if (!inDevelopmentAt && transition.toProgress === 'In Development') {
        inDevelopmentAt = new Date(transition.changedAt);
      } else if (inDevelopmentAt && transition.toProgress === 'Live') {
        leadTimes.push((new Date(transition.changedAt).getTime() - inDevelopmentAt.getTime()) / (1000 * 60 * 60));
        break;
      }
    }
  }

  const averageInDevelopmentToLiveHours = leadTimes.length
    ? roundToTwoDecimals(leadTimes.reduce((sum, value) => sum + value, 0) / leadTimes.length)
    : 0;

  return {
    totalBugs,
    totalLiveBugs,
    criticalCount,
    averageEstimatedFixHours,
    averageAgeDays,
    recentTransitionCount,
    averageInDevelopmentToLiveHours,
    severityDistribution,
    progressDistribution,
  };
}

module.exports = {
  getSummary,
  getSeverityDistribution,
  getProgressDistribution,
  getAging,
  getRecentActivity,
  getWeeklySeverity,
  getFunnel,
};
