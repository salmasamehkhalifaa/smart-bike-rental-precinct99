require('dotenv').config();

const app = require('./app');
// express(), cors, express.json(), app.use('/api', routes)

const pool = require('./config/db');

pool.query('SELECT NOW()') // fail fast if pgAdmin's server is unreachable
    .then(() => app.listen(process.env.PORT, () => {
        console.log('API on :3000');
    }))
    .catch((err) => {
        console.error('DB connection failed:', err.message);
        process.exit(1);
    });