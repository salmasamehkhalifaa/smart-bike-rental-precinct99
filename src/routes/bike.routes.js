
const express = require('express');
const router = express.Router();

const deviceAuth = require('../middleware/deviceAuth');

const { authenticate, authorize } = require('../middleware/auth');

const bikeController = require('../controllers/bike.controller');
const rentalController = require('../controllers/rental.controller');

// Scan the bike's QR code to unlock it and start a rental
router.post('/:id/unlock', authenticate, authorize('rider'), rentalController.unlockBike);

router.get('/:id/lock-status', deviceAuth, bikeController.getLockStatus);

// Receive GPS coordinates from a bike
router.post('/:id/location', deviceAuth, bikeController.updateLocation);

// Retrieve the latest GPS location
router.get('/:id/location', authenticate, bikeController.getLocation);

router.get('/', authenticate, bikeController.listBikes);
router.post('/', authenticate, authorize('admin'), bikeController.createBike);
router.patch('/:id/status', authenticate, authorize('admin'), bikeController.updateBikeStatus);
router.get('/:id/qr', authenticate, bikeController.getBikeQrImage);
module.exports = router;
