
const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./users'));
router.use('/', require('./report.routes'));

// Bike GPS routes
router.use('/bikes', require('./bike.routes'));

// Rentals: end a ride, ride history (unlock lives under /bikes/:id/unlock)
router.use('/rentals', require('./rental.routes'));

router.use('/stations', require('./station.routes'));

module.exports = router;
