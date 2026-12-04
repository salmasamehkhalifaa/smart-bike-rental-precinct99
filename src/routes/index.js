const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth.routes'));

router.use('/', require('./report.routes'));

module.exports = router;