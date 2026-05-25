function validateReporterQuery(req) {
  return {
    query: {
      reporterName: req.query?.reporterName || undefined,
    },
  };
}

module.exports = {
  validateReporterQuery,
};
