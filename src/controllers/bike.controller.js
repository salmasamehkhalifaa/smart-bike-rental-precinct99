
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


module.exports = {
    updateLocation,
    getLocation
};
