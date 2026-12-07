const stationService = require('../services/station.service');
const { parseQrCode } = require('../utils/qrCode');
async function listStations(req, res, next) {
    try {
        const stations = await stationService.listStations();
        return res.status(200).json(stations);
    } catch (error) {
        return next(error);
    }
}

async function createStation(req, res, next) {
    const { station_name, qr_code, latitude, longitude, zone_id, capacity = null } = req.body ?? {};
    const stationName = typeof station_name === 'string' ? station_name.trim() : '';

    if (!stationName || stationName.length > 100) {
        return res.status(400).json({ error: 'station_name must be 1–100 characters' });
    }

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        return res.status(400).json({ error: 'latitude must be a number between -90 and 90' });
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        return res.status(400).json({ error: 'longitude must be a number between -180 and 180' });
    }

    if (!Number.isSafeInteger(zone_id) || zone_id <= 0) {
        return res.status(400).json({ error: 'zone_id must be a positive integer' });
    }

    if (capacity !== null &&
        (!Number.isInteger(capacity) || capacity < 1 || capacity > 2147483647)) {
        return res.status(400).json({ error: 'capacity must be a positive integer' });
    }

    try {
        const station = await stationService.createStation({
            station_name: stationName,
            qr_code: parseQrCode(qr_code),
            latitude,
            longitude,
            zone_id,
            capacity
        });

        return res.status(201).json(station);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Station QR code already exists' });
        }

        if (error.code === '23503') {
            return res.status(400).json({ error: 'The specified zone does not exist' });
        }

        return next(error);
    }
}

async function listAvailableBikes(req, res, next) {
    const stationId = req.params.id;

    if (!/^[1-9]\d{0,18}$/.test(stationId) ||
        BigInt(stationId) > 9223372036854775807n) {
        return res.status(400).json({ error: 'Invalid station ID' });
    }

    try {
        const bikes = await stationService.listAvailableBikes(stationId);

        if (bikes === null) {
            return res.status(404).json({ error: 'Station not found' });
        }

        return res.status(200).json(bikes);
    } catch (error) {
        return next(error);
    }
}

module.exports = { listStations, createStation, listAvailableBikes };