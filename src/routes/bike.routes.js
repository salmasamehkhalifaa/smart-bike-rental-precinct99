
const express = require('express');
const router = express.Router();

const deviceAuth = require('../middleware/deviceAuth');
const { authenticate } = require('../middleware/auth');

const bikeController = require('../controllers/bike.controller');

// Receive GPS coordinates from a bike
router.post('/:id/location', deviceAuth, bikeController.updateLocation);

// Retrieve the latest GPS location
router.get('/:id/location', authenticate, bikeController.getLocation);

module.exports = router;
