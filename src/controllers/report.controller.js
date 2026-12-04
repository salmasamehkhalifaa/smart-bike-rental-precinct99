
const reportService = require('../services/report.service');

// Return an appropriate error response.
function sendError(res, err) {
    if (Number.isInteger(err.status) &&
        err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({
            error: err.message
        });
    }

    console.error(err);

    return res.status(500).json({
        error: 'Internal server error'
    });
}

// POST /api/reports
async function createReport(req, res) {
    try {
        const { bike_id, description } = req.body || {};

        const report = await reportService.createReport(
            req.user.id,
            bike_id,
            description
        );

        return res.status(201).json(report);
    } catch (err) {
        return sendError(res, err);
    }
}

// GET /api/reports
async function getReports(req, res) {
    try {
        const reports = await reportService.getReports();

        return res.status(200).json(reports);
    } catch (err) {
        return sendError(res, err);
    }
}

// GET /api/admin/stats
async function getStats(req, res) {
    try {
        const stats = await reportService.getStats();

        return res.status(200).json(stats);
    } catch (err) {
        return sendError(res, err);
    }
}

module.exports = {
    createReport,
    getReports,
    getStats
};
