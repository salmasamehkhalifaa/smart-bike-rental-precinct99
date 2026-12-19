// Creates all tables and demo data in an EMPTY PostgreSQL database.
// Run from the project root:  node schema/load.js
// It asks for the connection string, so the password is never saved in a file.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { Writable } = require('node:stream');
const { Client } = require('pg');

const FILES = [
    '01_create_tables.sql',
    '03_seed_data.sql',
    '05_add_password_hash.sql',
    '05_users_module_columns.sql',
    '06_set_demo_passwords.sql',
    '07_bike_lock_and_station_capacity.sql'
];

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

async function main() {
    const connectionString = await askHidden('Paste the connection string (it stays hidden) and press Enter: ');
    if (!/^postgres(ql)?:\/\//.test(connectionString)) {
        throw new Error('That is not a connection string. It must start with postgresql://');
    }

    const client = new Client({ connectionString });
    await client.connect();
    try {
        const { rows } = await client.query(
            "SELECT COUNT(*)::int AS tables FROM information_schema.tables WHERE table_schema = 'public'");
        if (rows[0].tables > 0) {
            throw new Error(`The database already has ${rows[0].tables} tables. Nothing was changed.`);
        }
        for (const file of FILES) {
            await client.query(fs.readFileSync(path.join(__dirname, file), 'utf8'));
            console.log(`OK  ${file}`);
        }
        const counts = await client.query(`
            SELECT (SELECT COUNT(*)::int FROM users) AS users,
                   (SELECT COUNT(*)::int FROM bikes) AS bikes,
                   (SELECT COUNT(*)::int FROM stations) AS stations`);
        console.table(counts.rows);
        console.log('DATABASE READY');
    } finally {
        await client.end();
    }
}

main().catch((error) => {
    console.error('FAILED:', error.message);
    process.exit(1);
});
