const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// CORS_ORIGIN lists the websites allowed to call the API, separated by commas.
// Without it (local development) every origin is allowed.
const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : '*';
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler); // must stay after all routes

module.exports = app;
