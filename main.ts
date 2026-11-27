// News cover runner for the v3 entry: the finished entry.png sits next to
// this file, and this program delivers those exact bytes to the grader's
// output folder. The image is already complete, so nothing is drawn,
// re-encoded or resized here — the only job is a faithful copy.

import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  return dir !== undefined && dir !== '' ? dir : '/output';
}

function coverPath(): string {
  return fileURLToPath(new URL('./entry.png', import.meta.url));
}

function readCover(): Buffer {
  const path = coverPath();
  let info;
  try {
    info = statSync(path);
  } catch {
    throw new Error('entry.png is missing next to main.ts');
  }
  if (!info.isFile() || info.size === 0) {
    throw new Error('entry.png is empty or not a file');
  }
  if (info.size > 1048576) {
    throw new Error(`entry.png is ${info.size} bytes, over the 1 MiB gate`);
  }
  return readFileSync(path);
}

function clearDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { force: true, recursive: true });
  }
}

function main(): void {
  const dir = outputDir();
  const cover = readCover();
  clearDir(dir);
  const dest = join(dir, 'entry.png');
  writeFileSync(dest, cover);
  const back = readFileSync(dest);
  if (back.length !== cover.length || !back.equals(cover)) {
    throw new Error(
      `entry.png did not copy intact: ${back.length} bytes landed, ${cover.length} expected`,
    );
  }
  console.log(`wrote ${dest} (${back.length} bytes)`);
}

main();
