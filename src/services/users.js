// src/services/users.js  (business rules + SQL, no req/res)
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// GET /users/me
async function getProfile(userId) {
  const { rows } = await pool.query(
    `SELECT user_id, full_name, phone_number, giu_email, member_type, role,
            is_verified, created_at
       FROM users
      WHERE user_id = $1`,
    [userId]
  );
  if (!rows[0]) throw new HttpError(404, 'User not found');
  return rows[0];
}

// PATCH /users/me  (only full_name and phone_number can be changed)
async function updateProfile(userId, { full_name, phone_number }) {
  if (full_name === undefined && phone_number === undefined) {
    throw new HttpError(400, 'Provide full_name and/or phone_number');
  }
  if (full_name !== undefined &&
      (typeof full_name !== 'string' || full_name.trim().length < 2 || full_name.trim().length > 100)) {
    throw new HttpError(400, 'full_name must be a string of 2-100 characters');
  }
  // phone_number is NOT NULL in the schema, so null is not allowed
  if (phone_number !== undefined &&
      (typeof phone_number !== 'string' || !/^\+?[0-9\s-]{7,20}$/.test(phone_number))) {
    throw new HttpError(400, 'phone_number must be 7-20 digits (optional leading +)');
  }

  try {
    // COALESCE keeps the old value when a field is not sent
    const { rows } = await pool.query(
      `UPDATE users
          SET full_name    = COALESCE($2, full_name),
              phone_number = COALESCE($3, phone_number)
        WHERE user_id = $1
    RETURNING user_id, full_name, phone_number, giu_email, member_type, role,
              is_verified, created_at`,
      [
        userId,
        full_name === undefined ? null : full_name.trim(),
        phone_number === undefined ? null : phone_number,
      ]
    );
    if (!rows[0]) throw new HttpError(404, 'User not found');
    return rows[0];
  } catch (err) {
    if (err.code === '23505') throw new HttpError(409, 'Phone number already in use'); // UNIQUE violation
    throw err;
  }
}

// GET /users/me/stats  (finished rides only)
async function getStats(userId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int                                   AS total_rides,
            COALESCE(SUM(distance_km), 0)::float            AS total_distance_km,
            COALESCE(SUM(co2_saved_g), 0)::float            AS total_co2_saved_g,
            COALESCE(SUM(calories_burned), 0)::float        AS total_calories_burned
       FROM rentals
      WHERE user_id = $1 AND end_time IS NOT NULL`,
    [userId]
  );
  return rows[0];
}

module.exports = { getProfile, updateProfile, getStats };
