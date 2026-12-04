
const express = require('express');
const ctrl = require('../controllers/report.controller');
const {
    authenticate,
    authorize
} = require('../middleware/auth');

const router = express.Router();

// Any authenticated user can submit a damage report.
router.post('/reports', authenticate, ctrl.createReport);

// Only administrators can view all reports.
router.get('/reports', authenticate,
    authorize('admin'), ctrl.getReports);

// Only administrators can view fleet statistics.
router.get('/admin/stats', authenticate,
    authorize('admin'), ctrl.getStats);

module.exports = router;
