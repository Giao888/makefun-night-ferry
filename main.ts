// The Night Ferry — hand-in program for make.fun's point & click bounty.
// Node 22, standard library only. The game itself is the static files in
// game/ (a desktop browser loads them offline: index.html plus its own ES
// modules, no library, no network request). This program copies game/ and
// screenshots/ from beside this file to the output directory and writes
// dossier.json there, the summary the judge reads, using the vendored
// make.fun library in vendor/makefun-game.ts.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game locally with `node serve.ts`, then open http://localhost:8080.
// The grader runs it with /output as the output directory.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the game and its screenshots into the output directory. The copy is
// recursive and keeps the tree exactly as it ships in the repository.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces: at most 4 screenshots of 256 KiB each, at
// most 993 files / 48 MiB under game/, no game path over 1000 bytes, and a
// 160 KiB text budget for the dossier itself.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  // A short receipt on stdout: what the grader will find in the output.
  const shots = statSync(join(out, 'screenshots')).isDirectory()
    ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'))
    : [];
  console.log(
    `The Night Ferry handed in: ${shots.length} screenshot(s) (${shots.join(', ') || 'none'}), dossier.json ${dossier.length} bytes.`,
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print its words and exit 1.
  // The grader keeps a run's output, so a local run is where this is read.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
