
const pool = require('../config/db');

// Create an error with an HTTP status code.
function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    error.statusCode = status;
    return error;
}

// Validate positive PostgreSQL BIGINT IDs.
function isValidId(id) {
    if (typeof id === 'number' && !Number.isSafeInteger(id)) {
        return false;
    }

    if (typeof id !== 'number' && typeof id !== 'string') {
        return false;
    }

    return /^[1-9]\d*$/.test(String(id)) &&
        BigInt(id) <= 9223372036854775807n;
}

// 1. Submit a damaged bike report.
async function createReport(userId, bikeId, description) {
    if (!isValidId(userId)) {
        throw createError(400, 'Invalid user ID');
    }

    if (!isValidId(bikeId)) {
        throw createError(400, 'Invalid bike ID');
    }

    if (typeof description !== 'string' || !description.trim()) {
        throw createError(400, 'Description is required');
    }

    const query = `
        INSERT INTO emergency_reports (
            user_id,
            bike_id,
            report_type,
            description,
            report_time,
            status
        )
        VALUES ($1, $2, 'damage', $3, NOW(), 'open')
        RETURNING *;
    `;

    try {
        const result = await pool.query(query, [
            userId,
            bikeId,
            description.trim()
        ]);

        return result.rows[0];

    } catch (error) {
        if (error.code === '23503') {
            throw createError(404, 'User or bike not found');
        }

        throw error;
    }
}

// 2. Retrieve all reports with rider information.
async function getReports() {
    const query = `
        SELECT
            er.emergency_report_id,
            er.user_id,
            u.full_name,
            u.phone_number,
            er.bike_id,
            er.report_type,
            er.description,
            er.report_time,
            er.status
        FROM emergency_reports er
        JOIN users u ON er.user_id = u.user_id
        ORDER BY er.report_time DESC,
                 er.emergency_report_id DESC;
    `;

    const result = await pool.query(query);

    return result.rows;
}

// 3. Retrieve fleet statistics.
async function getStats() {
    const query = `
        SELECT
            COUNT(*)::int AS total_bikes,

            COUNT(*) FILTER (
                WHERE bike_status = 'available'
            )::int AS available_bikes,

            COUNT(*) FILTER (
                WHERE bike_status = 'reserved'
            )::int AS reserved_bikes,

            COUNT(*) FILTER (
                WHERE bike_status = 'rented'
            )::int AS rented_bikes,

            COUNT(*) FILTER (
                WHERE bike_status = 'maintenance'
            )::int AS maintenance_bikes,

            (
                SELECT COUNT(*)::int
                FROM emergency_reports
                WHERE status = 'open'
            ) AS open_reports,

            (
                SELECT COUNT(*)::int
                FROM emergency_reports
                WHERE status = 'in_progress'
            ) AS in_progress_reports,

            (
                SELECT COUNT(*)::int
                FROM emergency_reports
                WHERE status = 'resolved'
            ) AS resolved_reports

        FROM bikes;
    `;

    const result = await pool.query(query);

    return result.rows[0];
}

module.exports = {
    createReport,
    getReports,
    getStats
};
