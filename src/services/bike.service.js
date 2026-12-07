
const pool = require('../config/db');

// Save a new GPS location for a bike
async function updateLocation(bikeId, latitude, longitude) {
    const query = `
        INSERT INTO bike_locations (
            bike_id,
            latitude,
            longitude,
            recorded_at
        )
        SELECT bike_id, $2, $3, CURRENT_TIMESTAMP
        FROM bikes
        WHERE bike_id = $1
        RETURNING bike_location_id, bike_id, latitude, longitude, recorded_at
    `;

    const result = await pool.query(query, [
        bikeId,
        latitude,
        longitude
    ]);

    return result.rows[0] || null;
}

// Retrieve the latest GPS location of a bike
async function getLocation(bikeId) {
    const query = `
        SELECT
            bike_location_id,
            bike_id,
            latitude,
            longitude,
            recorded_at
        FROM bike_locations
        WHERE bike_id = $1
        ORDER BY recorded_at DESC, bike_location_id DESC
        LIMIT 1
    `;

    const result = await pool.query(query, [bikeId]);

    return result.rows[0] || null;
}
async function listBikes(bikeStatus = null) {
    const result = await pool.query(`
        SELECT bike_id, qr_code, battery_level, bike_status,
               zone_id, current_station_id
        FROM bikes
        WHERE ($1::text IS NULL OR bike_status::text = $1)
        ORDER BY bike_id
    `, [bikeStatus]);

    return result.rows;
}

async function createBike({ qr_code, battery_level, zone_id, current_station_id = null }) {
    const result = await pool.query(`
        INSERT INTO bikes (qr_code, battery_level, zone_id, current_station_id)
        VALUES ($1, $2, $3, $4)
        RETURNING bike_id, qr_code, battery_level, bike_status,
                  zone_id, current_station_id
    `, [qr_code, battery_level, zone_id, current_station_id]);

    return result.rows[0];
}

async function updateBikeStatus(bikeId, bikeStatus) {
    const result = await pool.query(
        `UPDATE bikes
         SET bike_status = $2
         WHERE bike_id = $1
         RETURNING bike_id, qr_code, battery_level, bike_status,
                   zone_id, current_station_id`,
        [bikeId, bikeStatus]
    );

    return result.rows[0] ?? null;
}

async function getBikeQrCode(bikeId) {
    const result = await pool.query(
        'SELECT qr_code FROM bikes WHERE bike_id = $1',
        [bikeId]
    );

    return result.rows[0]?.qr_code ?? null;
}

async function getLockStatus(bikeId) {
    const { rows } = await pool.query(
        'SELECT bike_id, lock_state FROM bikes WHERE bike_id = $1',
        [bikeId]
    );
    return rows[0] ?? null;
}

module.exports = {
    getLockStatus,
    updateLocation,
    getLocation,
    listBikes,
    createBike,
    updateBikeStatus,
    getBikeQrCode
};
