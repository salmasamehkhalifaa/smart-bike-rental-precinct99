// Puts the website online on Vercel (free Hobby plan).
// Run from the project root:  node deploy/deploy-web.js https://your-api-link.vercel.app
const path = require('node:path');
const { vercel, signIn, saveSetting, waitUntil, deploy } = require('./vercel-cli');

const PROJECT = 'smart-bike-rental';
const FRONTEND = path.join(__dirname, '..', 'frontend');

// An unknown user gets 401 only if the API could search the online database.
async function databaseAnswers(api) {
    const response = await fetch(`${api}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'nobody@example.invalid', password: 'not-a-real-user' })
    });
    return response.status === 401;
}

async function websiteWorks(link, api) {
    const home = await fetch(link);
    const page = await fetch(`${link}/stations`); // opens only if the rewrite to index.html works
    if (!home.ok || !page.ok) return false;
    const html = await page.text();
    const script = html.match(/\/assets\/index-[^"]+\.js/);
    if (!script) return false;
    const code = await (await fetch(link + script[0])).text();
    const worker = await fetch(`${link}/sw.js`);
    const manifest = await fetch(`${link}/manifest.webmanifest`);
    return code.includes(`${api}/api`) && worker.ok && manifest.ok;
}

async function main() {
    const api = (process.argv[2] || '').replace(/\/+$/, '').replace(/\/api$/, '');
    if (!/^https:\/\/[^/]+$/.test(api)) throw new Error('Add the API link after the command.');

    console.log('1/3  Checks');
    if (!(await waitUntil(() => databaseAnswers(api)))) throw new Error('The API cannot reach the database.');
    console.log('OK  API and online database answer');
    signIn();

    console.log('\n2/3  Settings');
    vercel(['project', 'add', PROJECT]); // fails harmlessly when the project already exists
    saveSetting(PROJECT, 'VITE_API_URL', `${api}/api`, '--no-sensitive'); // public: it is part of the website

    console.log('\n3/3  Deploying (1 to 3 minutes)');
    const link = await deploy(PROJECT, FRONTEND, (url) => websiteWorks(url, api));
    console.log(`\nWEBSITE READY  ${link}`);
}

main().catch((error) => {
    console.error('\nFAILED:', error.message);
    process.exit(1);
});
