// Small helpers shared by deploy-api.js and deploy-web.js.
const { spawnSync } = require('node:child_process');

function vercel(args, options = {}) {
    return spawnSync('npx', ['--yes', 'vercel@latest', ...args], {
        encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], ...options
    });
}

function signIn() {
    if (vercel(['whoami']).status !== 0) {
        if (vercel(['login'], { stdio: 'inherit' }).status !== 0) throw new Error('Vercel login did not finish.');
    }
    console.log(`OK  signed in to Vercel as ${vercel(['whoami']).stdout.trim()}`);
}

function saveSetting(project, name, value, kind) {
    const result = vercel(['env', 'add', name, '--environment', 'production',
        kind, '--force', '--yes', '--project', project], { input: value });
    if (result.status !== 0) {
        throw new Error(`Could not save ${name}: ${result.stderr.replaceAll(value, '[hidden]').trim()}`);
    }
    console.log(`OK  ${name}`);
}

// A new link can need some seconds before it answers, so try for up to a minute.
async function waitUntil(check) {
    for (let attempt = 0; attempt < 12; attempt += 1) {
        if (await check().catch(() => false)) return true;
        await new Promise((resolve) => setTimeout(resolve, 5000));
    }
    return false;
}

// Deploys a folder and returns its public link once check(link) is true.
async function deploy(project, folder, check) {
    const result = vercel(['deploy', '--prod', '--yes', '--project', project], { cwd: folder });
    const output = `${result.stdout}\n${result.stderr}`;
    if (result.status !== 0) throw new Error(`Deployment failed.\n${output.trim()}`);

    const links = output.match(/https:\/\/[a-z0-9-]+\.vercel\.app/g) || [];
    const link = links.sort((a, b) => a.length - b.length)[0]; // the public link is the short one
    if (!link || !(await waitUntil(() => check(link)))) {
        throw new Error(`It was deployed, but ${link || 'the link'} did not pass the check.`);
    }
    return link;
}

module.exports = { vercel, signIn, saveSetting, waitUntil, deploy };
