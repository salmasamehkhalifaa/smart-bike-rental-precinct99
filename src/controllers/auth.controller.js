const authService = require('../services/auth.service');

// sendError: use the status from an HttpError, or 500 for anything unexpected.
function sendError(res, err) {
    if (err.status) {
        return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
}

// register: read the body, call the service, answer 201 with the new user.
async function register(req, res) {
    try {
        const user = await authService.register(req.body || {});
        res.status(201).json({ user });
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

module.exports = { register, login };