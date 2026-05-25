function validateRequest(validator) {
  return async (req, res, next) => {
    try {
      const validated = await validator(req);
      req.validated = validated || {};
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = {
  validateRequest,
};
