const { randomUUID } = require('node:crypto');
const QRCode = require('qrcode');

const bikeService = require('../services/bike.service');

// POST /api/bikes/:id/location
// Receive and save GPS coordinates
async function updateLocation(req, res, next) {
    try {
        const bikeId = Number(req.params.id);
        const { latitude, longitude } = req.body;

        // Validate bike ID
        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            return res.status(400).json({
                error: 'Invalid bike ID'
            });
        }

        // Validate latitude
        if (
            typeof latitude !== 'number' ||
            !Number.isFinite(latitude) ||
            latitude < -90 ||
            latitude > 90
        ) {
            return res.status(400).json({
                error: 'Latitude must be a number between -90 and 90'
            });
        }

        // Validate longitude
        if (
            typeof longitude !== 'number' ||
            !Number.isFinite(longitude) ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                error: 'Longitude must be a number between -180 and 180'
            });
        }

        // Save location in PostgreSQL
        const location = await bikeService.updateLocation(
            bikeId,
            latitude,
            longitude
        );

        if (!location) {
            return res.status(404).json({
                error: 'Bike not found'
            });
        }

        return res.status(201).json({
            message: 'Bike location updated successfully',
            location
        });

    } catch (error) {
        next(error);
    }
}


// GET /api/bikes/:id/location
// Retrieve the latest GPS coordinates
async function getLocation(req, res, next) {
    try {
        const bikeId = Number(req.params.id);

        // Validate bike ID
        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            return res.status(400).json({
                error: 'Invalid bike ID'
            });
        }

        const location = await bikeService.getLocation(bikeId);

        if (!location) {
            return res.status(404).json({
                error: 'No GPS location found for this bike'
            });
        }

        return res.status(200).json({
            message: 'Bike location retrieved successfully',
            location
        });

    } catch (error) {
        next(error);
    }
}

async function getLockStatus(req, res, next) {
    const bikeId = Number(req.params.id);
    if (!Number.isSafeInteger(bikeId) || bikeId <= 0) {
        return res.status(400).json({ error: 'Invalid bike ID' });
    }

    try {
        const bike = await bikeService.getLockStatus(bikeId);
        if (!bike) {
            return res.status(404).json({ error: 'Bike not found' });
        }

        return res.json({
            ...bike,
            command: bike.lock_state === 'UNLOCKED' ? 'unlock' : 'lock'
        });
    } catch (error) {
        return next(error);
    }
}

const allowedStatuses = ['available', 'reserved', 'rented', 'maintenance'];

async function listBikes(req, res, next) {
    const { bike_status } = req.query;
    if (bike_status !== undefined && !allowedStatuses.includes(bike_status)) {
        return res.status(400).json({ error: 'Invalid bike_status filter' });
    }

    try {
        const bikes = await bikeService.listBikes(bike_status);
        return res.status(200).json(bikes);
    } catch (error) {
        next(error);
    }
}

async function createBike(req, res, next) {
    const { battery_level, zone_id, current_station_id = null } = req.body ?? {};

    if (!Number.isInteger(battery_level) || battery_level < 0 || battery_level > 100) {
        return res.status(400).json({ error: 'Battery level must be an integer from 0 to 100' });
    }

    if (!Number.isSafeInteger(zone_id) || zone_id <= 0) {
        return res.status(400).json({ error: 'Zone ID must be a positive integer' });
    }

    if (current_station_id !== null &&
        (!Number.isSafeInteger(current_station_id) || current_station_id <= 0)) {
        return res.status(400).json({ error: 'Station ID must be a positive integer or null' });
    }

    try {
        const bike = await bikeService.createBike({
            qr_code: randomUUID(),
            battery_level,
            zone_id,
            current_station_id
        });

        return res.status(201).json(bike);
    } catch (error) {
        if (error.code === '23503') {
            return res.status(400).json({ error: 'The specified zone or station does not exist' });
        }

        return next(error);
    }
}

async function updateBikeStatus(req, res, next) {
    const bikeId = Number(req.params.id);
    const { bike_status } = req.body ?? {};

    if (!Number.isSafeInteger(bikeId) || bikeId <= 0) {
        return res.status(400).json({ error: 'Invalid bike ID' });
    }

    if (!allowedStatuses.includes(bike_status)) {
        return res.status(400).json({
            error: 'bike_status must be available, reserved, rented, or maintenance'
        });
    }

    try {
        const bike = await bikeService.updateBikeStatus(bikeId, bike_status);

        if (!bike) {
            return res.status(404).json({ error: 'Bike not found' });
        }

        return res.status(200).json(bike);
    } catch (error) {
        return next(error);
    }
}

async function getBikeQrImage(req, res, next) {
    const bikeId = Number(req.params.id);

    if (!Number.isSafeInteger(bikeId) || bikeId <= 0) {
        return res.status(400).json({ error: 'Invalid bike ID' });
    }

    try {
        const qrCode = await bikeService.getBikeQrCode(bikeId);

        if (qrCode === null) {
            return res.status(404).json({ error: 'Bike not found' });
        }

        const image = await QRCode.toBuffer(qrCode);
        return res.type('png').send(image);
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    getLockStatus,
    updateLocation,
    getLocation,
    listBikes,
    createBike,
    updateBikeStatus,
    getBikeQrImage
};
