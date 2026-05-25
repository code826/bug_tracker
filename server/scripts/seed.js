const { loadEnv } = require('../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../src/config/database');
const Bug = require('../src/models/Bug');
const ProgressTransition = require('../src/models/ProgressTransition');

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function main() {
  const env = loadEnv();
  await connectDatabase(env.mongodbUri);

  await Promise.all([
    Bug.deleteMany({}),
    ProgressTransition.deleteMany({}),
  ]);

  const seedBugs = [
    {
      title: 'Login form crashes on invalid credentials',
      severity: 'High',
      progress: 'In QA',
      reporterName: 'Jane Doe',
      estimatedFixHours: 6,
      dateReported: daysAgo(18),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(18) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(16) },
        { fromProgress: 'In Development', toProgress: 'In QA', changedAt: daysAgo(13) },
      ],
    },
    {
      title: 'Dashboard metrics duplicate after refresh',
      severity: 'Medium',
      progress: 'In Development',
      reporterName: 'John Smith',
      estimatedFixHours: 4,
      dateReported: daysAgo(12),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(12) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(10) },
      ],
    },
    {
      title: 'Search filter ignores reporter name',
      severity: 'Critical',
      progress: 'Live',
      reporterName: 'Jane Doe',
      estimatedFixHours: 8,
      dateReported: daysAgo(32),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(32) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(30) },
        { fromProgress: 'In Development', toProgress: 'In Code Review', changedAt: daysAgo(27) },
        { fromProgress: 'In Code Review', toProgress: 'In QA', changedAt: daysAgo(24) },
        { fromProgress: 'In QA', toProgress: 'Ready for Release', changedAt: daysAgo(22) },
        { fromProgress: 'Ready for Release', toProgress: 'Live', changedAt: daysAgo(20) },
      ],
    },
    {
      title: 'Analytics cards show stale numbers',
      severity: 'Low',
      progress: 'Ready for Release',
      reporterName: 'Maya Patel',
      estimatedFixHours: 3,
      dateReported: daysAgo(9),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(9) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(8) },
        { fromProgress: 'In Development', toProgress: 'In Code Review', changedAt: daysAgo(7) },
        { fromProgress: 'In Code Review', toProgress: 'Ready for Release', changedAt: daysAgo(3) },
      ],
    },
    {
      title: 'Mobile table row overflows viewport',
      severity: 'Trivial',
      progress: 'Not Started',
      reporterName: 'Chris Lee',
      estimatedFixHours: 2,
      dateReported: daysAgo(4),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(4) },
      ],
    },
    {
      title: 'CSV export misses headers',
      severity: 'High',
      progress: 'In Code Review',
      reporterName: 'Asha Khan',
      estimatedFixHours: 5,
      dateReported: daysAgo(15),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(15) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(14) },
        { fromProgress: 'In Development', toProgress: 'In Code Review', changedAt: daysAgo(11) },
      ],
    },
    {
      title: 'Bug detail page loses focus after save',
      severity: 'Medium',
      progress: 'In QA',
      reporterName: 'John Smith',
      estimatedFixHours: 5,
      dateReported: daysAgo(21),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(21) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(19) },
        { fromProgress: 'In Development', toProgress: 'In QA', changedAt: daysAgo(18) },
      ],
    },
    {
      title: 'Toast stacking hides validation errors',
      severity: 'Low',
      progress: 'In Development',
      reporterName: 'Maya Patel',
      estimatedFixHours: 3,
      dateReported: daysAgo(7),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(7) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(6) },
      ],
    },
    {
      title: 'Progress history order appears reversed',
      severity: 'Critical',
      progress: 'In QA',
      reporterName: 'Jane Doe',
      estimatedFixHours: 7,
      dateReported: daysAgo(25),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(25) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(23) },
        { fromProgress: 'In Development', toProgress: 'In Code Review', changedAt: daysAgo(22) },
        { fromProgress: 'In Code Review', toProgress: 'In QA', changedAt: daysAgo(21) },
      ],
    },
    {
      title: 'Filter chips overlap on smaller screens',
      severity: 'Medium',
      progress: 'Live',
      reporterName: 'Chris Lee',
      estimatedFixHours: 4,
      dateReported: daysAgo(40),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(40) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(39) },
        { fromProgress: 'In Development', toProgress: 'Live', changedAt: daysAgo(35) },
      ],
    },
    {
      title: 'Filter defaults reset after page reload',
      severity: 'Low',
      progress: 'In Development',
      reporterName: 'Asha Khan',
      estimatedFixHours: 2,
      dateReported: daysAgo(2),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(2) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(1) },
      ],
    },
    {
      title: 'Release notes modal blocks keyboard navigation',
      severity: 'High',
      progress: 'Ready for Release',
      reporterName: 'Maya Patel',
      estimatedFixHours: 6,
      dateReported: daysAgo(28),
      transitions: [
        { fromProgress: null, toProgress: 'Not Started', changedAt: daysAgo(28) },
        { fromProgress: 'Not Started', toProgress: 'In Development', changedAt: daysAgo(27) },
        { fromProgress: 'In Development', toProgress: 'In QA', changedAt: daysAgo(24) },
        { fromProgress: 'In QA', toProgress: 'Ready for Release', changedAt: daysAgo(22) },
      ],
    },
  ];

  const insertedBugs = [];
  for (const seedBug of seedBugs) {
    const bug = await Bug.create({
      title: seedBug.title,
      severity: seedBug.severity,
      progress: seedBug.progress,
      reporterName: seedBug.reporterName,
      estimatedFixHours: seedBug.estimatedFixHours,
      dateReported: seedBug.dateReported,
    });
    insertedBugs.push(bug);

    const transitions = seedBug.transitions.map((transition) => ({
      bugId: bug._id,
      fromProgress: transition.fromProgress,
      toProgress: transition.toProgress,
      note: transition.note || null,
      changedAt: transition.changedAt,
    }));

    await ProgressTransition.insertMany(transitions);
  }

  await Promise.all([
    Bug.syncIndexes(),
    ProgressTransition.syncIndexes(),
  ]);

  console.log(`Seeded ${insertedBugs.length} bugs and ${await ProgressTransition.countDocuments()} transitions.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase().catch(() => {});
  });
