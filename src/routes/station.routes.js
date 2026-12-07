const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');

const stationController = require('../controllers/station.controller');

const router = express.Router();

router.get('/', authenticate, stationController.listStations);
router.post('/', authenticate, authorize('admin'), stationController.createStation);
router.get('/:id/bikes', authenticate, stationController.listAvailableBikes);
module.exports = router;