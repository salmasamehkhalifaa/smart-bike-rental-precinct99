const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

const SALT_ROUNDS = 10;
const ALLOWED_MEMBER_TYPES = ['student', 'staff'];
const DEFAULT_ROLE = 'rider';
const GIU_EMAIL_REGEX = /^[^\s@]+@([a-z0-9-]+\.)*giu-uni\.de$/i; // TODO: match the project's GIU email rule

// register: validate input, reject duplicates, hash the password,
// insert the user, and return the new user without the password hash.
async function register({ full_name, phone_number, giu_email, password, member_type }) {
    const name = typeof full_name === 'string' ? full_name.trim() : '';
    const phone = typeof phone_number === 'string' ? phone_number.trim() : '';
    const email = typeof giu_email === 'string' && giu_email.trim() ? giu_email.trim() : null;

    if (!name || !phone || !password || !member_type) {
        throw new HttpError(400, 'full_name, phone_number, password and member_type are required');
    }
    if (typeof password !== 'string' || password.length < 8) {
        throw new HttpError(400, 'Password must be at least 8 characters');
    }
    if (!ALLOWED_MEMBER_TYPES.includes(member_type)) {
        throw new HttpError(400, 'member_type must be student or staff');
    }
    if (member_type === 'student' && !email) {
        throw new HttpError(400, 'Students must provide a GIU email');
    }
    if (email && !GIU_EMAIL_REGEX.test(email)) {
        throw new HttpError(400, 'Invalid GIU email format');
    }

    const existing = await pool.query(
        'SELECT user_id FROM users WHERE phone_number = $1 OR giu_email = $2',
        [phone, email]
    );
    if (existing.rows.length > 0) {
        throw new HttpError(409, 'An account with this phone number or email already exists');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
        `INSERT INTO users (full_name, phone_number, giu_email, member_type, role, password_hash)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING user_id, full_name, phone_number, giu_email, member_type, role, is_verified, created_at`,
        [name, phone, email, member_type, DEFAULT_ROLE, passwordHash]
    );

    return result.rows[0];
}

// login: find the user by email or phone, compare the password with
// bcrypt.compare, and return a signed JWT containing { id, role }.
async function login({ identifier, password }) {
    if (!identifier || !password) {
        throw new HttpError(400, 'identifier and password are required');
    }

    const result = await pool.query(
        'SELECT user_id, full_name, giu_email, phone_number, role, password_hash FROM users WHERE giu_email = $1 OR phone_number = $1',
        [identifier]
    );
    const user = result.rows[0];

    if (!user || !user.password_hash) {
        throw new HttpError(401, 'Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
        throw new HttpError(401, 'Invalid credentials');
    }

    const token = jwt.sign(
        { id: user.user_id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    return {
        token,
        user: {
            user_id: user.user_id,
            full_name: user.full_name,
            giu_email: user.giu_email,
            phone_number: user.phone_number,
            role: user.role
        }
    };
}

module.exports = { register, login };