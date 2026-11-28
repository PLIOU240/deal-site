// DealHound — a Black Friday 2026 deal finder, entered in
// black-friday-deal-finder-01 (Node 22, standard library only).
//
// What it is: app/ is the site itself — plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step, no network requests). Its
// 30 deals live in app/data.js, each with the store, the sale price, the usual
// price, a link to the product at that store, when the price was checked and
// where it was read. The verdict on each card answers the brief's question
// head-on — is this really a deal? — and the About page says exactly where
// every price came from, including the three deals we checked and left out.
//
// What this program does: it hands the site in. It copies app/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (the screenshots, the
// first load's files and bytes, and the source), with the vendored make.fun
// library. Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// DealHound refuses to hand in a site with no front page: the grader would
// have nothing to screenshot, so fail loudly here instead of quietly.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('DealHound: app/index.html is missing — nothing to hand in.');
}
// Same for the screenshots: an entry with no screenshots of its own site
// running would be judged blind, so refuse to hand in an empty folder.
if (existsSync(join(here, 'screenshots')) && readdirSync(join(here, 'screenshots')).length === 0) {
  throw new Error('DealHound: screenshots/ is empty — take the screenshots first.');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// A one-line handover so the run log says what went in: the app files and the
// screenshots the judge will see first.
const shots = existsSync(join(here, 'screenshots')) ? readdirSync(join(here, 'screenshots')).sort() : [];
console.log(`DealHound: handed in app/ and ${shots.length} screenshot(s) (${shots.join(', ') || 'none'}) to ${out}`);
