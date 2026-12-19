// Puts the backend API online on Vercel (free Hobby plan).
// First time:          node deploy/deploy-api.js
// After code changes:  node deploy/deploy-api.js --update   (keeps the saved secrets)
// Secrets go straight to Vercel. They are never printed or saved in the project.
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { Writable } = require('node:stream');
const { Client } = require('pg');
const { vercel, signIn, saveSetting, deploy } = require('./vercel-cli');

const ROOT = path.join(__dirname, '..');
const PROJECT = 'smart-bike-rental-api';
const WEBSITE = 'https://smart-bike-rental-blush.vercel.app'; // the only site allowed by CORS
const DEVICE_KEY_FILE = path.join(os.homedir(), 'smart-bike-device-key.txt');

// Ask without showing what is typed or pasted.
function askHidden(question) {
    const hidden = new Writable({ write: (chunk, encoding, done) => done() });
    const rl = readline.createInterface({ input: process.stdin, output: hidden, terminal: true });
    process.stdout.write(question);
    return new Promise((resolve) => rl.question('', (answer) => {
        rl.close();
        process.stdout.write('\n');
        resolve(answer.trim());
    }));
}

async function checkDatabase(connectionString) {
    if (!/^postgres(ql)?:\/\//.test(connectionString)) {
        throw new Error('That is not a connection string. It must start with postgresql://');
    }
    if (/@(localhost|127\.0\.0\.1)/.test(connectionString)) {
        throw new Error('That is the database on your Mac. Copy the one from Neon.');
    }
    const client = new Client({ connectionString });
    await client.connect();
    try {
        const { rows } = await client.query('SELECT COUNT(*)::int AS stations FROM stations');
        console.log(`OK  Neon database connected (${rows[0].stations} stations)`);
    } finally {
        await client.end();
    }
}

// Keep the same device key on later runs, so the bike simulator keeps working.
function getDeviceKey() {
    if (!fs.existsSync(DEVICE_KEY_FILE)) {
        fs.writeFileSync(DEVICE_KEY_FILE, crypto.randomBytes(24).toString('hex'), { mode: 0o600 });
    }
    return fs.readFileSync(DEVICE_KEY_FILE, 'utf8').trim();
}

// Our API answers GET /api/users/me without a login with 401 and a JSON error.
async function isOurApi(url) {
    const response = await fetch(`${url}/api/users/me`);
    return response.status === 401 && Boolean((await response.json()).error);
}

async function main() {
    console.log('1/4  Vercel account');
    signIn();

    if (!process.argv.includes('--update')) await saveSecrets();
    saveSetting(PROJECT, 'CORS_ORIGIN', WEBSITE, '--no-sensitive');

    console.log('\n4/4  Deploying (1 to 3 minutes)');
    const link = await deploy(PROJECT, ROOT, isOurApi);
    console.log(`\nAPI READY  ${link}`);
}

// Asks for the database link, creates the keys and stores them on Vercel.
async function saveSecrets() {
    console.log('\n2/4  Database');
    const databaseUrl = await askHidden('Paste the NEW Neon connection string (it stays hidden) and press Enter: ');
    await checkDatabase(databaseUrl);

    console.log('\n3/4  Settings');
    vercel(['project', 'add', PROJECT]); // fails harmlessly when the project already exists
    const settings = {
        DATABASE_URL: databaseUrl,
        JWT_SECRET: crypto.randomBytes(48).toString('hex'),
        DEVICE_KEY: getDeviceKey(),
        EMAIL_MODE: 'dev'
    };
    for (const [name, value] of Object.entries(settings)) {
        saveSetting(PROJECT, name, value, '--sensitive');
    }
}

main().catch((error) => {
    console.error('\nFAILED:', error.message);
    process.exit(1);
});
