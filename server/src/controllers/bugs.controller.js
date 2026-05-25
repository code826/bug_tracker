const {
  createBug,
  listBugs,
  getBugWithTransitions,
  updateBug,
  deleteBug,
  listProgressTransitions,
  addProgressTransition,
} = require('../services/bugs.service');
const { sendSuccess } = require('../utils/apiResponse');
const { buildPaginationMeta } = require('../utils/pagination');

async function list(req, res, next) {
  try {
    const { query } = req.validated;
    const result = await listBugs(query);
    const meta = buildPaginationMeta({
      page: query.page,
      limit: query.limit,
      total: result.total,
    });

    return sendSuccess(res, { items: result.items }, meta);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const bug = await createBug(req.validated.body);
    return sendSuccess(res, { bug }, {}, 201);
  } catch (error) {
    next(error);
  }
}

async function detail(req, res, next) {
  try {
    const { id } = req.validated.params;
    const result = await getBugWithTransitions(id);
    return sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.validated.params;
    const bug = await updateBug(id, req.validated.body);
    return sendSuccess(res, { bug });
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const { id } = req.validated.params;
    const bug = await deleteBug(id);
    return sendSuccess(res, { bug });
  } catch (error) {
    next(error);
  }
}

async function progressTransitions(req, res, next) {
  try {
    const { id } = req.validated.params;
    const transitions = await listProgressTransitions(id);
    return sendSuccess(res, { items: transitions });
  } catch (error) {
    next(error);
  }
}

async function addTransition(req, res, next) {
  try {
    const { id } = req.validated.params;
    const result = await addProgressTransition(id, req.validated.body);
    return sendSuccess(res, result, {}, 201);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  list,
  create,
  detail,
  update,
  remove,
  progressTransitions,
  addTransition,
};
