// Checks the live redirects: for every old page in this repository, fetch it
// from cookbook.nodered.org, with and without `.html`, and check it redirects
// to its `redirect_to` address, and that the address works on nodered.org.
//
// Usage: node check-redirects.mjs [old-site-url] [new-site-url]   (Node.js 18+)
// The URLs default to the live sites; pass local ones to test before launch.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const OLD = (process.argv[2] || 'https://cookbook.nodered.org').replace(/\/$/, '');
const NEW = 'https://nodered.org'; // the address the redirects name
const NEW_FETCH = (process.argv[3] || NEW).replace(/\/$/, ''); // where to check it
const root = path.dirname(new URL(import.meta.url).pathname);

// Every .md page outside _-prefixed folders, except the README
async function pages(dir = root, rel = '') {
	const found = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (entry.name.startsWith('_') || entry.name.startsWith('.')) continue;
		const name = path.join(rel, entry.name);
		if (entry.isDirectory()) found.push(...(await pages(path.join(dir, entry.name), name)));
		else if (entry.name.endsWith('.md') && name !== 'README.md') found.push(name);
	}
	return found;
}

const checked = new Map(); // new address -> status, fetched once each
let failures = 0;
const fail = (msg) => { failures++; console.log('FAIL', msg); };

for (const file of (await pages()).sort()) {
	const text = await readFile(path.join(root, file), 'utf8');
	const to = text.match(/^redirect_to:\s*(\S+)$/m)?.[1];
	if (!to) continue; // not a redirect page
	const base = '/' + file.replace(/\.md$/, '');
	const urls = base.endsWith('/index')
		? [base.slice(0, -'index'.length), base + '.html']
		: [base, base + '.html'];
	for (const url of urls) {
		const res = await fetch(OLD + url, { redirect: 'manual' });
		const body = await res.text();
		const target = body.match(/http-equiv="refresh" content="0; url=([^"]+)"/)?.[1];
		if (res.status !== 200) fail(`${url}: status ${res.status}`);
		else if (target !== NEW + to) fail(`${url}: redirects to ${target}, expected ${NEW + to}`);
	}
	const page = to.split('#')[0];
	if (!checked.has(page)) checked.set(page, (await fetch(NEW_FETCH + page)).status);
	if (checked.get(page) !== 200) fail(`${NEW_FETCH + page}: status ${checked.get(page)}`);
}

const res404 = await fetch(OLD + '/no-such-page');
const target404 = (await res404.text()).match(/url=([^"]+)"/)?.[1];
if (target404 !== NEW + '/cookbook/') fail(`unknown page redirects to ${target404}`);

console.log(failures ? `${failures} failures` : `All redirects OK (${checked.size} new pages checked)`);
process.exit(failures ? 1 : 0);
