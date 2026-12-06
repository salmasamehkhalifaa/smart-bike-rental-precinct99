const express = require('express');
const { authenticate } = require('../middleware/auth');
const ctrl = require('../controllers/rental.controller');

const router = express.Router();

// /history must come before /:id routes.
router.get('/history', authenticate, ctrl.getHistory);

router.post('/:id/end', authenticate, ctrl.endRental);

module.exports = router;
