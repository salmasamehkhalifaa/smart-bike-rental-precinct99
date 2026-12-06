
const express = require('express');
const router = express.Router();

const deviceAuth = require('../middleware/deviceAuth');

const { authenticate, authorize } = require('../middleware/auth');

const bikeController = require('../controllers/bike.controller');

// Receive GPS coordinates from a bike
router.post('/:id/location', deviceAuth, bikeController.updateLocation);

// Retrieve the latest GPS location
router.get('/:id/location', authenticate, bikeController.getLocation);

router.get('/', authenticate, bikeController.listBikes);
router.post('/', authenticate, authorize('admin'), bikeController.createBike);
router.patch('/:id/status', authenticate, authorize('admin'), bikeController.updateBikeStatus);
router.get('/:id/qr', authenticate, bikeController.getBikeQrImage);
module.exports = router;
