// HomeBudget — household budget site entry (Node 22, standard library only).
// The site is this directory's app/ folder, plain static files a browser opens
// at app/index.html (HTML, CSS and JavaScript, no build step), its figures held
// in its own files: nothing it runs, styles or shows loads over the network.
// The program hands it in: it copies app/ and screenshots/ from beside this
// file to /output (or $MAKEFUN_OUTPUT_DIR) and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be
// byte for byte what its own copy writes.
//
// Run it:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// NOTE: do NOT remove `out` itself — in the grader /output is a mount point
// owned by another user, so removing it fails and the run exits 1. Just make
// sure it exists; it starts empty in the grader, and cpSync below overwrites
// any file with the same name on a local re-run.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Verify the hand-in is complete before reporting success: the site, its
// screenshots and the dossier must all be present in the output directory.
const pages = readdirSync(join(out, 'app')).filter((f) => f.endsWith('.html'));
const shots = readdirSync(join(out, 'screenshots'));
if (!existsSync(join(out, 'dossier.json')) || pages.length === 0 || shots.length === 0) {
  throw new Error('incomplete output: site, dossier or screenshots missing');
}
const data = readFileSync(join(out, 'app', 'data.js'), 'utf8');
if (!data.includes('SAMPLE')) throw new Error('incomplete output: site data missing');
// The dossier must be valid JSON the judge can read back.
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
if (!dossier || typeof dossier !== 'object') throw new Error('incomplete output: dossier is not valid JSON');
console.log(`Wrote the site to ${out} (${pages.length} pages, ${shots.length} screenshots)`);
