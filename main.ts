// Hearth & Ledger, handed in: a Node 22 program, standard library only,
// that carries the finished household budget site to the grader. The site
// itself is plain static files under app/ (index.html plus its own CSS and
// ES modules, no build step, no network request), and the screenshots under
// screenshots/ are real renders of that code. This program copies both
// folders beside it into the output directory and writes dossier.json with
// the vendored make.fun library — the summary the judge reads.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site itself while building it with `node serve.ts`, then open
// http://localhost:8080 in a desktop browser.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const sourceRoot = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const siteFolder = join(sourceRoot, 'app');
const shotsFolder = join(sourceRoot, 'screenshots');

function mustBeFolder(path, label) {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`${label} is missing: expected a folder at ${path}`);
  }
}

function emptyFolderContents(folder) {
  // Clear what a previous run left behind, entry by entry. The folder
  // itself is never removed: in the grader it may belong to someone else
  // (/output is root-owned), and removing it fails the whole run.
  for (const entry of readdirSync(folder)) {
    rmSync(join(folder, entry), { recursive: true, force: true });
  }
}

function mirrorTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const src = join(from, entry);
    const dst = join(to, entry);
    if (statSync(src).isDirectory()) mirrorTree(src, dst);
    else copyFileSync(src, dst);
  }
}

mustBeFolder(siteFolder, 'app/');
mustBeFolder(shotsFolder, 'screenshots/');

const shotNames = readdirSync(shotsFolder).filter((name) => !name.startsWith('.'));
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`screenshots/ holds ${shotNames.length} renders; the entry needs 3 or 4`);
}
if (!existsSync(join(siteFolder, 'index.html'))) {
  throw new Error('app/index.html is missing: the site has no front door');
}

mkdirSync(destination, { recursive: true });
emptyFolderContents(destination);
mirrorTree(siteFolder, join(destination, 'app'));
mirrorTree(shotsFolder, join(destination, 'screenshots'));

// The scorer's own caps, from the bounty gate: only text_max_bytes shapes
// the dossier's bytes; the rest refuse an entry the scorer would refuse —
// more than 4 screenshots or one over 256 KiB, more than 993 files in app/
// or 16 MiB of app files in all.
const dossierText = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(destination, 'dossier.json'), dossierText);
console.log(`Hearth & Ledger handed in: app/ (${readdirSync(siteFolder).length} files) + ${shotNames.length} screenshots + dossier.json (${dossierText.length} bytes) in ${destination}`);
