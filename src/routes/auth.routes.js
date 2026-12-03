const express = require('express');
const ctrl = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', ctrl.register);
router.post('/verify-email', ctrl.verifyEmail);
router.post('/resend-code', ctrl.resendCode);
router.post('/login', ctrl.login);

module.exports = router;