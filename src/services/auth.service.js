const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { sendVerificationEmail } = require('../utils/mailer');

const SALT_ROUNDS = 10;
const ALLOWED_MEMBER_TYPES = ['student', 'staff'];
const DEFAULT_ROLE = 'rider';
// student: firstname.lastname@student.giu-uni.de   staff: firstname.lastname@giu-uni.de
const STUDENT_EMAIL_REGEX = /^[a-z0-9-]+\.[a-z0-9-]+@student\.giu-uni\.de$/i;
const STAFF_EMAIL_REGEX = /^[a-z0-9-]+\.[a-z0-9-]+@giu-uni\.de$/i;

// isDevEmailMode: in dev mode (the default) the code is also returned in the
// API response, so Postman can verify without reading an inbox.
function isDevEmailMode() {
    return process.env.EMAIL_MODE !== 'smtp';
}

// normalizeEmail: trim and lowercase an email, or return null if empty.
function normalizeEmail(value) {
    return typeof value === 'string' && value.trim() ? value.trim().toLowerCase() : null;
}

// createVerificationCode: make a 6-digit code, store only its bcrypt hash in
// verification_codes (expires in 10 minutes), and return the plain code.
async function createVerificationCode(db, userId) {
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    const codeHash = await bcrypt.hash(code, SALT_ROUNDS);
    await db.query(
        `INSERT INTO verification_codes (user_id, code_hash, verification_method, expires_at)
         VALUES ($1, $2, 'email', NOW() + INTERVAL '10 minutes')`,
        [userId, codeHash]
    );
    return code;
}

// sendCode: email the code; return false (and log) instead of crashing if sending fails.
async function sendCode(email, code) {
    try {
        await sendVerificationEmail(email, code);
        return true;
    } catch (err) {
        console.error('Email sending failed:', err.message);
        return false;
    }
}

// register: validate input, reject duplicates, hash the password, insert the
// user and a verification code in one transaction, then email the code.
async function register({ full_name, phone_number, giu_email, password, member_type }) {
    const name = typeof full_name === 'string' ? full_name.trim() : '';
    const phone = typeof phone_number === 'string' ? phone_number.trim() : '';
    const email = normalizeEmail(giu_email);

    if (!name || !phone || !password || !member_type) {
        throw new HttpError(400, 'full_name, phone_number, password and member_type are required');
    }
    if (typeof password !== 'string' || password.length < 8) {
        throw new HttpError(400, 'Password must be at least 8 characters');
    }
    if (!ALLOWED_MEMBER_TYPES.includes(member_type)) {
        throw new HttpError(400, 'member_type must be student or staff');
    }
    if (!email) {
        throw new HttpError(400, 'A GIU email is required');
    }
    const emailRegex = member_type === 'student' ? STUDENT_EMAIL_REGEX : STAFF_EMAIL_REGEX;
    if (!emailRegex.test(email)) {
        throw new HttpError(400, member_type === 'student'
            ? 'Student email must look like firstname.lastname@student.giu-uni.de'
            : 'Staff email must look like firstname.lastname@giu-uni.de');
    }

    const existing = await pool.query(
        'SELECT user_id FROM users WHERE phone_number = $1 OR giu_email = $2',
        [phone, email]
    );
    if (existing.rows.length > 0) {
        throw new HttpError(409, 'An account with this phone number or email already exists');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const client = await pool.connect();
    let user;
    let code;
    try {
        await client.query('BEGIN');
        const result = await client.query(
            `INSERT INTO users (full_name, phone_number, giu_email, member_type, role, password_hash)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING user_id, full_name, phone_number, giu_email, member_type, role, is_verified, created_at`,
            [name, phone, email, member_type, DEFAULT_ROLE, passwordHash]
        );
        user = result.rows[0];
        code = await createVerificationCode(client, user.user_id);
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23505') {
            throw new HttpError(409, 'An account with this phone number or email already exists');
        }
        throw err;
    } finally {
        client.release();
    }

    const emailSent = await sendCode(user.giu_email, code);
    const response = {
        user,
        message: emailSent
            ? 'Account created. Check your GIU email for the verification code.'
            : 'Account created, but the email could not be sent. Use /auth/resend-code.'
    };
    if (isDevEmailMode()) {
        response.verification_code = code;
    }
    return response;
}

// verifyEmail: check the newest unused, unexpired code for this email and,
// if it matches, mark the code as used and the user as verified.
async function verifyEmail({ email, code }) {
    const normalized = normalizeEmail(email);
    if (!normalized || !code) {
        throw new HttpError(400, 'email and code are required');
    }

    const userResult = await pool.query(
        'SELECT user_id, is_verified FROM users WHERE LOWER(giu_email) = $1',
        [normalized]
    );
    const user = userResult.rows[0];
    if (!user) {
        throw new HttpError(400, 'Invalid email or code');
    }
    if (user.is_verified) {
        throw new HttpError(409, 'Email is already verified');
    }

    const codeResult = await pool.query(
        `SELECT verification_code_id, code_hash FROM verification_codes
         WHERE user_id = $1 AND verification_method = 'email'
           AND verified_at IS NULL AND expires_at > NOW()
         ORDER BY verification_code_id DESC
         LIMIT 1`,
        [user.user_id]
    );
    const row = codeResult.rows[0];
    if (!row) {
        throw new HttpError(400, 'Code expired or not found. Request a new one.');
    }

    const matches = await bcrypt.compare(String(code), row.code_hash);
    if (!matches) {
        throw new HttpError(400, 'Invalid email or code');
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query(
            'UPDATE verification_codes SET verified_at = NOW() WHERE verification_code_id = $1',
            [row.verification_code_id]
        );
        await client.query('UPDATE users SET is_verified = TRUE WHERE user_id = $1', [user.user_id]);
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }

    return { message: 'Email verified. You can now log in.' };
}

// resendCode: issue a new code for an unverified account. The answer is the
// same whether or not the email exists, so it cannot be used to probe accounts.
async function resendCode({ email }) {
    const normalized = normalizeEmail(email);
    if (!normalized) {
        throw new HttpError(400, 'email is required');
    }

    const message = 'If this account exists and is not verified, a new code was sent.';
    const result = await pool.query(
        'SELECT user_id, giu_email, is_verified FROM users WHERE LOWER(giu_email) = $1',
        [normalized]
    );
    const user = result.rows[0];
    if (!user || user.is_verified) {
        return { message };
    }

    const code = await createVerificationCode(pool, user.user_id);
    await sendCode(user.giu_email, code);

    const response = { message };
    if (isDevEmailMode()) {
        response.verification_code = code;
    }
    return response;
}

// login: find the user by email or phone, compare the password with
// bcrypt.compare, require a verified email, and return a signed JWT { id, role }.
async function login({ identifier, password }) {
    if (!identifier || !password) {
        throw new HttpError(400, 'identifier and password are required');
    }

    const result = await pool.query(
        `SELECT user_id, full_name, giu_email, phone_number, role, is_verified, password_hash
         FROM users WHERE LOWER(giu_email) = LOWER($1) OR phone_number = $1`,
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

    if (!user.is_verified) {
        throw new HttpError(403, 'Please verify your email before logging in');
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

module.exports = { register, verifyEmail, resendCode, login };