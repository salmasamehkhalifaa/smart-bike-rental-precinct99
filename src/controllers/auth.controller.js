const authService = require('../services/auth.service');

// sendError: use the status from an HttpError, or 500 for anything unexpected.
function sendError(res, err) {
    if (err.status) {
        return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
}

// register: read the body, call the service, answer 201.
async function register(req, res) {
    try {
        const result = await authService.register(req.body || {});
        res.status(201).json(result);
    } catch (err) {
        sendError(res, err);
    }
}

// verifyEmail: read email and code, call the service, answer 200.
async function verifyEmail(req, res) {
    try {
        const result = await authService.verifyEmail(req.body || {});
        res.status(200).json(result);
    } catch (err) {
        sendError(res, err);
    }
}

// resendCode: read the email, call the service, answer 200.
async function resendCode(req, res) {
    try {
        const result = await authService.resendCode(req.body || {});
        res.status(200).json(result);
    } catch (err) {
        sendError(res, err);
    }
}

// login: read the body, call the service, answer 200 with the token.
async function login(req, res) {
    try {
        const result = await authService.login(req.body || {});
        res.status(200).json(result);
    } catch (err) {
        sendError(res, err);
    }
}

module.exports = { register, verifyEmail, resendCode, login };