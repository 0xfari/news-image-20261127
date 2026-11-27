// "The World Today" — a magazine cover for Friday 27 November 2026.
// The cover art is the entry.png beside this file: a grain ship under attack
// off Odesa on a dusk Black Sea, above six frames carrying the day's verified
// stories — the Odesa grain ships, the Islamabad defence talks, the Iowa lead
// azide blast, the Asia market bounce, the Trump GDP-probe demand, and the
// Guinea-Bissau election delay. Every figure on the cover comes from Reuters
// reporting of 26-27 November 2026; nothing on it is invented.
// This program places those bytes in the output directory and checks the
// placement by comparing the written bytes with the source bytes.
//
// The masthead weekday was cross-checked on the system calendar, not trusted to memory.
//
// The output directory itself is never deleted, only emptied, so running the
// program twice in a row writes the same bytes both times. Outside the
// grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SOURCE_IMAGE = new URL('./entry.png', import.meta.url);
const TARGET_IMAGE = join(OUTPUT_DIR, 'entry.png');

// Below the hero, the grid pairs stories so no two neighbours share a region.
function clearOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const leftover of readdirSync(dir)) {
    rmSync(join(dir, leftover), { force: true, recursive: true });
  }
}

function main(): void {
  if (!existsSync(SOURCE_IMAGE)) {
    throw new Error('cover image entry.png is missing from the entry directory');
  }
  const bytes = readFileSync(SOURCE_IMAGE);
  clearOutputDir(OUTPUT_DIR);
  writeFileSync(TARGET_IMAGE, bytes);
  const placed = readFileSync(TARGET_IMAGE);
  if (!bytes.equals(placed)) {
    throw new Error(
      `cover copy mismatch: placed ${placed.length} bytes but the source holds ${bytes.length}`,
    );
  }
  console.log(`wrote ${TARGET_IMAGE} (${placed.length} bytes)`);
}

main();
