const pool = require('../config/db');

async function listStations() {
    const result = await pool.query(`
        SELECT s.station_id, s.station_name, s.qr_code, s.latitude,
               s.longitude, s.zone_id, s.capacity, COUNT(b.bike_id)::int AS available_bikes
        FROM stations AS s
        LEFT JOIN bikes AS b
          ON b.current_station_id = s.station_id
         AND b.bike_status = 'available'
        GROUP BY s.station_id
        ORDER BY s.station_id
    `);

    return result.rows;
}
async function createStation({ station_name, qr_code, latitude, longitude, zone_id, capacity }) {
    const result = await pool.query(
        `INSERT INTO stations (station_name, qr_code, latitude, longitude, zone_id, capacity)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING station_id, station_name, qr_code, latitude, longitude, zone_id, capacity`,
        [station_name, qr_code, latitude, longitude, zone_id, capacity]
    );

    return result.rows[0];
}

async function listAvailableBikes(stationId) {
    const { rows } = await pool.query(
        `SELECT b.bike_id, b.qr_code, b.battery_level, b.bike_status,
                b.zone_id, b.current_station_id
         FROM stations AS s
         LEFT JOIN bikes AS b
           ON b.current_station_id = s.station_id
          AND b.bike_status = 'available'
         WHERE s.station_id = $1
         ORDER BY b.bike_id`,
        [stationId]
    );

    if (rows.length === 0) {
        return null;
    }

    return rows.filter((bike) => bike.bike_id !== null);
}

module.exports = { listStations, createStation, listAvailableBikes };