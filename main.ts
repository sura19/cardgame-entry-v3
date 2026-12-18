// Monsoon Kites v3 hand-in: copy game/ and screenshots/ to the output
// directory and write dossier.json with the kit library, so the sealed
// scorer rebuilds the identical dossier byte for byte.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const shots = readdirSync(join(outputDir, 'screenshots'))
    .filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`expected 3-4 screenshots, found ${shots.length}`);
  }
  console.log(`Monsoon Kites v3 handed in: ${shots.length} screenshots `
    + `(${shots.join(', ')}), dossier.json ${dossier.length} bytes -> ${outputDir}`);
}

try {
  handIn();
} catch (error) {
  console.error(error instanceof DossierError
    ? `dossier refused: ${error.message}`
    : `hand-in failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
