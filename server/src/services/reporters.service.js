const Bug = require('../models/Bug');

async function listReporters() {
  const results = await Bug.aggregate([
    {
      $match: {
        deletedAt: null,
        reporterName: { $exists: true, $ne: '' },
      },
    },
    {
      $group: {
        _id: '$reporterName',
      },
    },
    {
      $sort: {
        _id: 1,
      },
    },
  ]);

  return results.map((item) => item._id);
}

module.exports = {
  listReporters,
};
