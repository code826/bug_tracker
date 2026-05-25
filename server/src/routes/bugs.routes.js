const express = require('express');
const controller = require('../controllers/bugs.controller');
const { validateRequest } = require('../middlewares/validateRequest');
const {
  validateBugIdParams,
  validateCreateBug,
  validateUpdateBug,
  validateListBugs,
  validateProgressTransitionRequest,
} = require('../validators/bugs.validator');

const router = express.Router();

router.get('/', validateRequest(validateListBugs), controller.list);
router.post('/', validateRequest(validateCreateBug), controller.create);
router.get('/:id', validateRequest(validateBugIdParams), controller.detail);
router.patch('/:id', validateRequest((req) => ({
  ...validateBugIdParams(req),
  ...validateUpdateBug(req),
})), controller.update);
router.delete('/:id', validateRequest(validateBugIdParams), controller.remove);
router.get('/:id/progress-transitions', validateRequest(validateBugIdParams), controller.progressTransitions);
router.post('/:id/progress-transitions', validateRequest(validateProgressTransitionRequest), controller.addTransition);

module.exports = router;
