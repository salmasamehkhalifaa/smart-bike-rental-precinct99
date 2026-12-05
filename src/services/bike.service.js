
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

module.exports = {
    updateLocation,
    getLocation
};
