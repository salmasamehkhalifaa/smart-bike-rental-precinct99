const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./users'));

router.use('/', require('./report.routes'));

module.exports = router;