// deviceAuth: read the x-device-key header and compare it with
// process.env.DEVICE_KEY. Respond 401 if it is missing or wrong.
function deviceAuth(req, res, next) {
    const deviceKey = req.headers['x-device-key'];
    if (!deviceKey || deviceKey !== process.env.DEVICE_KEY) {
        return res.status(401).json({ error: 'Unauthorized: invalid device key' });
    }
    next();
}

module.exports = deviceAuth;    