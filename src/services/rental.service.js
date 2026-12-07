// Rentals: unlock a bike, end a ride, ride history.
// Business rules + SQL only (no req/res), like the other services.
const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { parseQrCode } = require('../utils/qrCode');
const {
    durationMinutes,
    calculateRideMetrics
} = require('../utils/rideMetrics');

// Positive integer that fits in a PostgreSQL BIGINT.
function isValidId(id) {
    return /^[1-9]\d*$/.test(String(id)) &&
        BigInt(id) <= 9223372036854775807n;
}

// Run fn(client) inside BEGIN/COMMIT, rolling back on any error.
async function withTransaction(fn) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await fn(client);
        await client.query('COMMIT');
        return result;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

const RENTAL_COLUMNS = `
    rental_id, user_id, bike_id, end_station_id,
    start_time, end_time, duration_minutes,
    total_cost::float AS total_cost,
    penalty_amount::float AS penalty_amount,
    distance_km::float AS distance_km,
    co2_saved_g::float AS co2_saved_g,
    calories_burned::float AS calories_burned
`;

// POST /bikes/:id/unlock
// The rider scans the bike's QR code; if it matches and the bike is free,
// the bike becomes 'rented' and a new open rental is created.
async function unlockBike(userId, bikeId, qrCodeInput) {
    if (!isValidId(bikeId)) {
        throw new HttpError(400, 'Invalid bike ID');
    }
    const qrCode = parseQrCode(qrCodeInput);

    try {
        return await withTransaction(async (client) => {
            // Lock the user row so two unlock requests from the same
            // rider cannot both pass the "no open ride" check.
            const user = await client.query(
                'SELECT user_id FROM users WHERE user_id = $1 FOR UPDATE',
                [userId]
            );
            if (!user.rows[0]) throw new HttpError(404, 'User not found');

            const openRide = await client.query(
                `SELECT rental_id FROM rentals
                  WHERE user_id = $1 AND end_time IS NULL`,
                [userId]
            );
            if (openRide.rows[0]) {
                throw new HttpError(409,
                    `You already have an active rental (#${openRide.rows[0].rental_id})`);
            }

            // Lock the bike row so two riders cannot unlock it at once.
            const bikeResult = await client.query(
                `SELECT bike_id, qr_code, bike_status, battery_level,
                        current_station_id
                   FROM bikes WHERE bike_id = $1 FOR UPDATE`,
                [bikeId]
            );
            const bike = bikeResult.rows[0];
            if (!bike) throw new HttpError(404, 'Bike not found');

            if (bike.qr_code !== qrCode) {
                throw new HttpError(400, 'QR code does not match this bike');
            }

            if (bike.bike_status === 'maintenance') {
                throw new HttpError(409, 'Bike is under maintenance');
            }
            if (bike.bike_status === 'rented') {
                throw new HttpError(409, 'Bike is already rented');
            }
            if (bike.bike_status === 'reserved') {
                // Only the rider holding a valid reservation may unlock it.
                const reservation = await client.query(
                    `UPDATE reservations
                        SET status = 'fulfilled'
                      WHERE bike_id = $1 AND user_id = $2
                        AND status = 'active'
                        AND expiry_time > CURRENT_TIMESTAMP
                  RETURNING reservation_id`,
                    [bikeId, userId]
                );
                if (!reservation.rows[0]) {
                    throw new HttpError(409, 'Bike is reserved by another rider');
                }
            }

            // Record where the ride starts, so distance can be measured.
            if (bike.current_station_id) {
                await client.query(
                    `INSERT INTO bike_locations (bike_id, latitude, longitude, recorded_at)
                     SELECT $1, latitude, longitude, CURRENT_TIMESTAMP
                       FROM stations WHERE station_id = $2`,
                    [bikeId, bike.current_station_id]
                );
            }

            // The bike leaves its dock and is now rented.
            await client.query(
                `UPDATE bikes
                    SET bike_status = 'rented', lock_state = 'UNLOCKED', current_station_id = NULL
                  WHERE bike_id = $1`,
                [bikeId]
            );

            const rental = await client.query(
                `INSERT INTO rentals (user_id, bike_id, start_time)
                 VALUES ($1, $2, CURRENT_TIMESTAMP)
                 RETURNING rental_id, user_id, bike_id, start_time`,
                [userId, bikeId]
            );

            return {
                ...rental.rows[0],
                status: 'active',
                start_station_id: bike.current_station_id,
                battery_level: bike.battery_level
            };
        });
    } catch (err) {
        // rentals_one_open_ride_per_bike: another ride on this bike won the race.
        if (err.code === '23505') {
            throw new HttpError(409, 'Bike is already rented');
        }
        throw err;
    }
}

// POST /rentals/:id/end
// The rider scans the QR code of the station where they return the bike.
// Distance, CO2, calories, duration and cost are calculated and saved,
// and the bike becomes 'available' at that station.
async function endRental(user, rentalId, stationQrInput) {
    if (!isValidId(rentalId)) {
        throw new HttpError(400, 'Invalid rental ID');
    }
    const stationQr = parseQrCode(stationQrInput, 'station_qr_code');

    return withTransaction(async (client) => {
        const rentalResult = await client.query(
            `SELECT rental_id, user_id, bike_id, start_time, end_time,
                    LOCALTIMESTAMP AS now
               FROM rentals WHERE rental_id = $1 FOR UPDATE`,
            [rentalId]
        );
        const rental = rentalResult.rows[0];
        if (!rental) throw new HttpError(404, 'Rental not found');

        // Riders may only end their own rides; admins may end any ride.
        if (String(rental.user_id) !== String(user.id) && user.role !== 'admin') {
            throw new HttpError(403, 'You can only end your own rentals');
        }
        if (rental.end_time) {
            throw new HttpError(409, 'Rental has already ended');
        }

        const stationResult = await client.query(
            `SELECT station_id, station_name, latitude, longitude, capacity
               FROM stations WHERE qr_code = $1 FOR UPDATE`,
            [stationQr]
        );
        const station = stationResult.rows[0];
        if (!station) {
            throw new HttpError(404, 'No station matches this QR code');
        }

        if (station.capacity !== null) {
            const { rows: [occupancy] } = await client.query(
                'SELECT COUNT(*)::int AS docked FROM bikes WHERE current_station_id = $1',
                [station.station_id]
            );
            if (occupancy.docked >= station.capacity) {
                throw new HttpError(409, 'Station is full');
            }
        }

        const endTime = rental.now;

        // Path = last known position at the start + GPS readings during
        // the ride + the return station.
        const startPoint = await client.query(
            `SELECT latitude, longitude FROM bike_locations
              WHERE bike_id = $1 AND recorded_at <= $2
              ORDER BY recorded_at DESC, bike_location_id DESC
              LIMIT 1`,
            [rental.bike_id, rental.start_time]
        );
        const ridePoints = await client.query(
            `SELECT latitude, longitude FROM bike_locations
              WHERE bike_id = $1 AND recorded_at > $2 AND recorded_at <= $3
              ORDER BY recorded_at, bike_location_id`,
            [rental.bike_id, rental.start_time, endTime]
        );
        const path = [
            ...startPoint.rows,
            ...ridePoints.rows,
            { latitude: station.latitude, longitude: station.longitude }
        ];

        const minutes = durationMinutes(rental.start_time, endTime);
        const metrics = calculateRideMetrics(path, minutes);

        let updated;
        try {
            updated = await client.query(
                `UPDATE rentals
                    SET end_time = $2,
                        end_station_id = $3,
                        duration_minutes = $4,
                        total_cost = $5,
                        distance_km = $6,
                        co2_saved_g = $7,
                        calories_burned = $8
                  WHERE rental_id = $1
              RETURNING ${RENTAL_COLUMNS}`,
                [
                    rentalId, endTime, station.station_id, minutes,
                    metrics.total_cost, metrics.distance_km,
                    metrics.co2_saved_g, metrics.calories_burned
                ]
            );
        } catch (err) {
            if (err.code === '42703') { // undefined column
                throw new Error(
                    'rentals is missing metric columns: run schema/05_users_module_columns.sql');
            }
            throw err;
        }

        // The bike is docked at the return station and free again.
        await client.query(
            `UPDATE bikes
                SET bike_status = 'available', lock_state = 'LOCKED', current_station_id = $2
              WHERE bike_id = $1`,
            [rental.bike_id, station.station_id]
        );

        await client.query(
            `INSERT INTO bike_locations (bike_id, latitude, longitude, recorded_at)
             VALUES ($1, $2, $3, $4)`,
            [rental.bike_id, station.latitude, station.longitude, endTime]
        );

        return {
            ...updated.rows[0],
            status: 'completed',
            end_station_name: station.station_name
        };
    });
}

// GET /rentals/history
// The signed-in rider's rides, newest first (active ride included).
async function getHistory(userId, { limit = 50, offset = 0 } = {}) {
    if (!/^\d+$/.test(String(limit)) || Number(limit) < 1 || Number(limit) > 100) {
        throw new HttpError(400, 'limit must be an integer from 1 to 100');
    }
    if (!/^\d+$/.test(String(offset))) {
        throw new HttpError(400, 'offset must be a non-negative integer');
    }

    const { rows } = await pool.query(
        `SELECT r.rental_id, r.bike_id, b.qr_code AS bike_qr_code,
                r.start_time, r.end_time, r.duration_minutes,
                r.end_station_id, s.station_name AS end_station_name,
                r.total_cost::float AS total_cost,
                r.penalty_amount::float AS penalty_amount,
                r.distance_km::float AS distance_km,
                r.co2_saved_g::float AS co2_saved_g,
                r.calories_burned::float AS calories_burned,
                CASE WHEN r.end_time IS NULL THEN 'active' ELSE 'completed' END AS status
           FROM rentals r
           JOIN bikes b ON b.bike_id = r.bike_id
      LEFT JOIN stations s ON s.station_id = r.end_station_id
          WHERE r.user_id = $1
          ORDER BY r.start_time DESC, r.rental_id DESC
          LIMIT $2 OFFSET $3`,
        [userId, Number(limit), Number(offset)]
    );
    return rows;
}

module.exports = { unlockBike, endRental, getHistory };
