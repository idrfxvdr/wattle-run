// Wattle Run hand-in program (Node 22, standard library only).
//
// It takes the static game in ./game and the four renders in ./screenshots and copies both into
// the output directory (MAKEFUN_OUTPUT_DIR when set, otherwise /output), then writes a single
// dossier.json beside them describing the entry. The dossier is produced by the vendored make.fun
// helper buildDossier, which walks game/ and screenshots/ and summarises the source files, the
// vendored files, the assets and the totals exactly as the sealed scorer expects.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(destination, { recursive: true });

// Copy the playable game and the screenshots across as plain files.
cpSync(join(repoRoot, 'game'), join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
const shotsDir = join(repoRoot, 'screenshots');
if (existsSync(shotsDir)) {
  for (const name of ['1-run.jpg', '2-farmyard.jpg', '3-title.jpg', '4-end.jpg']) {
    const src = join(shotsDir, name);
    if (existsSync(src)) copyFileSync(src, join(destination, 'screenshots', name));
  }
}

// Write the dossier with the same caps the scorer enforces, so an over-limit entry is caught here.
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(destination, 'dossier.json'), dossier);