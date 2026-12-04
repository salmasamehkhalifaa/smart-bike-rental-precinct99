// src/controllers/users.js  (reads req, calls a service, sends res; no SQL here)
const userService = require('../services/users');

async function getMe(req, res, next) {
  try {
    res.json(await userService.getProfile(req.user.id));
  } catch (err) {
    next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    res.json(await userService.updateProfile(req.user.id, req.body || {}));
  } catch (err) {
    next(err);
  }
}

async function getMyStats(req, res, next) {
  try {
    res.json(await userService.getStats(req.user.id));
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateMe, getMyStats };
