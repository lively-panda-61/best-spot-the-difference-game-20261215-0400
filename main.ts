// Twin Lanterns hand-in: copies game/ and screenshots/ into the output
// directory and writes dossier.json with the kit's buildDossier, byte for
// byte as the gate rebuilds it. MAKEFUN_OUTPUT_DIR stands in for /output
// when running outside the grader.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = import.meta.dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function emptyDirectory(dir: string): void {
  // Empty the contents, never remove the directory itself: the grader owns it.
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in repository`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

const screenshotNames = readdirSync(join(repoRoot, 'screenshots'))
  .filter((name) => !name.startsWith('.'))
  .sort();
if (screenshotNames.length < 3 || screenshotNames.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${screenshotNames.length}`);
}

emptyDirectory(outputDir);
copyTree('game');
copyTree('screenshots');
console.log(`screenshots: ${screenshotNames.join(', ')} (cover: ${screenshotNames[0]})`);

const dossier = buildDossier(outputDir, DOSSIER_CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Twin Lanterns: game/ + screenshots/ copied, dossier.json ${dossier.length} bytes`);
