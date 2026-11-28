// Tabloid front-page delivery for news-image-20261127 v4.
// The finished cover art ships in this folder as entry.png; this program
// only carries those bytes into the grader's output folder and checks the
// copy landed whole. It draws nothing and fetches nothing.
// v4 note: tabloid, not magazine — one picture carries the day, so the
// delivery job is deliberately boring: copy, hash, confirm, done.

import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

const COVER_NAME = 'entry.png';
const MAX_BYTES = 1024 * 1024;
const DEFAULT_OUT_DIR = '/output';

function pickOutDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== '') {
    return fromEnv;
  }
  return DEFAULT_OUT_DIR;
}

function coverPath(): string {
  return path.join(path.dirname(new URL(import.meta.url).pathname),
    COVER_NAME);
}

function readCover(): Buffer {
  const file = coverPath();
  const info = fs.statSync(file);
  if (info.isDirectory()) {
    throw new Error(`${COVER_NAME} is a folder, not the cover image`);
  }
  if (info.size === 0) {
    throw new Error(`${COVER_NAME} is empty`);
  }
  if (info.size > MAX_BYTES) {
    throw new Error(
      `${COVER_NAME} is ${info.size} bytes, over the 1 MiB limit`,
    );
  }
  return fs.readFileSync(file);
}

function clearDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    fs.rmSync(path.join(dir, name), { force: true, recursive: true });
  }
}

function digest(bytes: Buffer): string {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function placeCover(dir: string, bytes: Buffer): string {
  clearDir(dir);
  const target = path.join(dir, COVER_NAME);
  fs.writeFileSync(target, bytes);
  const landed = fs.readFileSync(target);
  if (!landed.equals(bytes)) {
    throw new Error('landed bytes differ from the cover image');
  }
  if (digest(landed) !== digest(bytes)) {
    throw new Error('landed sha256 differs from the cover image');
  }
  return target;
}

function run(): void {
  const outDir = pickOutDir();
  const cover = readCover();
  const target = placeCover(outDir, cover);
  console.log(
    `delivered ${target} (${cover.length} bytes, sha256 ${digest(cover)})`,
  );
}

try {
  run();
} catch (err) {
  console.error(`delivery failed: ${(err as Error).message}`);
  process.exitCode = 1;
}
