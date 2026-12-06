
const express = require('express');
const router = express.Router();

const deviceAuth = require('../middleware/deviceAuth');
const { authenticate } = require('../middleware/auth');

const bikeController = require('../controllers/bike.controller');
const rentalController = require('../controllers/rental.controller');

// Scan the bike's QR code to unlock it and start a rental
router.post('/:id/unlock', authenticate, rentalController.unlockBike);

// Receive GPS coordinates from a bike
router.post('/:id/location', deviceAuth, bikeController.updateLocation);

// Retrieve the latest GPS location
router.get('/:id/location', authenticate, bikeController.getLocation);

module.exports = router;
