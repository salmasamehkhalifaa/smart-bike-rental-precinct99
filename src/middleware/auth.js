const jwt = require('jsonwebtoken');

// authenticate: read the Bearer token from the Authorization header,
// verify its signature and expiry, then set req.user = { id, role }.
// Respond 401 if the token is missing, invalid, or expired.
function authenticate(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or malformed Authorization header' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Missing token' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
        if (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ error: 'Token expired' });
            }
            return res.status(401).json({ error: 'Invalid token' });
        }
        req.user = { id: payload.id, role: payload.role };
        next();
    });
}

// authorize: return a middleware that allows only the given roles.
// Respond 403 if req.user.role is not one of them.
function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
        }
        next();
    };
}
module.exports = { authenticate, authorize };