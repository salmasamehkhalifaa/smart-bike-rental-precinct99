// Plays the role of a bike's GPS device, so a demo ride has a realistic distance.
//
//   node scripts/simulate-ride.js <api link> [bike ID] [station number]
//
// 1. Start it, then unlock the bike in the app.
// 2. The bike moves in a loop around its station at 15 km/h.
// 3. End the ride at the same station. The script stops by itself.
//
// The device key comes from DEVICE_KEY or from the file written by deploy/deploy-api.js.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SPEED_KMH = 15;       // a normal city cycling speed
const LOOP_RADIUS_M = 60;   // about 380 m per lap
const INTERVAL_MS = 3000;
const METRES_PER_DEGREE = 111320;

// Positions from schema/03_seed_data.sql (demo values, not real campus coordinates).
const STATIONS = { 1: [30.00, 31.00], 2: [30.01, 31.01], 3: [30.02, 31.02] };

const api = (process.argv[2] || '').replace(/\/+$/, '').replace(/\/api$/, '');
const bikeId = Number(process.argv[3] || 1);
const station = STATIONS[process.argv[4] || bikeId];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readDeviceKey() {
    if (process.env.DEVICE_KEY) return process.env.DEVICE_KEY;
    const file = path.join(os.homedir(), 'smart-bike-device-key.txt');
    if (!fs.existsSync(file)) throw new Error('No device key found. Set DEVICE_KEY first.');
    return fs.readFileSync(file, 'utf8').trim();
}

async function request(key, url, body) {
    const response = await fetch(`${api}/api/bikes/${bikeId}/${url}`, {
        method: body ? 'POST' : 'GET',
        headers: { 'x-device-key': key, 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
}

const isUnlocked = async (key) => (await request(key, 'lock-status')).lock_state === 'UNLOCKED';

// A point on a circle that passes through the station (distance 0 = the station).
function positionAfter(metres) {
    const angle = metres / LOOP_RADIUS_M;
    const north = LOOP_RADIUS_M * Math.sin(angle);
    const east = LOOP_RADIUS_M * (1 - Math.cos(angle));
    const [latitude, longitude] = station;
    return {
        latitude: latitude + north / METRES_PER_DEGREE,
        longitude: longitude + east / (METRES_PER_DEGREE * Math.cos(latitude * Math.PI / 180))
    };
}

async function main() {
    if (!/^https?:\/\//.test(api)) throw new Error('Add the API link after the command.');
    if (!station) throw new Error('The station number must be 1, 2 or 3.');
    const key = readDeviceKey();

    console.log(`Waiting for bike ${bikeId} to be unlocked in the app (Ctrl+C to stop)...`);
    while (!(await isUnlocked(key))) await wait(2000);

    console.log(`Ride started. Moving at ${SPEED_KMH} km/h.`);
    const start = Date.now();
    while (await isUnlocked(key)) {
        const metres = (SPEED_KMH / 3.6) * ((Date.now() - start) / 1000);
        await request(key, 'location', positionAfter(metres));
        console.log(`  ${(metres / 1000).toFixed(2)} km`);
        await wait(INTERVAL_MS);
    }
    console.log('The bike was returned. Simulation finished.');
}

main().catch((error) => {
    console.error('FAILED:', error.message);
    process.exit(1);
});
