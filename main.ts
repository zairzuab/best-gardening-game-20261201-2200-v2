// Sunpetal Hollow — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ beside it into the
// output directory and writes /output/dossier.json with the vendored
// make.fun library, so the judge reads exactly what the game holds.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The program writes ONLY to the output directory, never back into the repo.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes;
// the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB
// of game files in all, or a path under game/ over 1000 bytes).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossier;
try {
  // Build twice and compare: the hand-in must be deterministic, so two
  // runs over the same files have to write identical bytes.
  const first = buildDossier(out, caps);
  const second = buildDossier(out, caps);
  if (Buffer.compare(Buffer.from(first), Buffer.from(second)) !== 0) {
    console.error('main.ts: no dossier.json written: buildDossier is not deterministic');
    process.exitCode = 1;
  } else {
    dossier = first;
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

if (dossier !== undefined) {
  writeFileSync(join(out, 'dossier.json'), dossier);
  // Read the dossier back and confirm it parses and holds the screenshots.
  const back = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
  const images = Array.isArray(back.images) ? back.images.length : 0;
  console.log(`main.ts: dossier.json written (${dossier.length} bytes, ${images} images)`);
}
