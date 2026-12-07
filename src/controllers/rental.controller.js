// Rentals controller: reads req, calls the service, sends res (no SQL here).
const rentalService = require('../services/rental.service');

// POST /api/bikes/:id/unlock   body: { qr_code }
async function unlockBike(req, res, next) {
    try {
        const { qr_code } = req.body || {};
        const rental = await rentalService.unlockBike(
            req.user.id, req.params.id, qr_code);

        res.status(201).json({
            message: 'Bike unlocked, rental started',
            lock: { command: 'UNLOCK' },
            rental
        });
    } catch (err) {
        next(err);
    }
}

// POST /api/rentals/:id/end   body: { station_qr_code }
async function endRental(req, res, next) {
    try {
        const { station_qr_code } = req.body || {};
        const rental = await rentalService.endRental(
            req.user, req.params.id, station_qr_code);

        res.status(200).json({
            message: 'Rental ended',
            rental
        });
    } catch (err) {
        next(err);
    }
}

// GET /api/rentals/history?limit=&offset=
async function getHistory(req, res, next) {
    try {
        const rentals = await rentalService.getHistory(req.user.id, req.query);
        res.status(200).json({ count: rentals.length, rentals });
    } catch (err) {
        next(err);
    }
}

module.exports = { unlockBike, endRental, getHistory };
