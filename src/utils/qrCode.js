// QR code validation for bikes and stations.
// A scanned QR code is plain text such as "DEMO-BIKE-001" or "DEMO-STATION-002".
// The database column is VARCHAR(100), so anything longer can never match.
const HttpError = require('./httpError');

const QR_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

// Return the trimmed QR code, or throw 400 if it is missing or malformed.
function parseQrCode(value, fieldName = 'qr_code') {
    if (typeof value !== 'string' || !value.trim()) {
        throw new HttpError(400, `${fieldName} is required`);
    }

    const qr = value.trim();

    if (!QR_PATTERN.test(qr)) {
        throw new HttpError(400,
            `${fieldName} must be 1-100 letters, digits, "-" or "_"`);
    }

    return qr;
}

module.exports = { parseQrCode };
