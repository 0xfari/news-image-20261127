// News cover runner: takes the finished entry.png sitting next to this
// script and drops an exact copy into the grader's output folder.
// Nothing is drawn or re-encoded here — the image is already complete,
// so this step is purely about delivering those bytes intact.

import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function pickOutputFolder(): string {
  const given = process.env.MAKEFUN_OUTPUT_DIR;
  if (given !== undefined && given !== '') {
    return given;
  }
  return '/output';
}

function coverFileLocation(): string {
  return fileURLToPath(new URL('./entry.png', import.meta.url));
}

function loadCoverBytes(): Buffer {
  const location = coverFileLocation();
  let info;
  try {
    info = statSync(location);
  } catch {
    throw new Error('entry.png could not be found beside main.ts');
  }
  if (!info.isFile() || info.size === 0) {
    throw new Error('entry.png is present but holds no image data');
  }
  return readFileSync(location);
}

function emptyFolder(folder: string): void {
  mkdirSync(folder, { recursive: true });
  for (const item of readdirSync(folder)) {
    rmSync(join(folder, item), { force: true, recursive: true });
  }
}

// A byte that arrives altered is worse than a byte that never arrives,
// so the copy is checked twice: once by length, once by content.
function deliverCover(): void {
  const folder = pickOutputFolder();
  const source = loadCoverBytes();
  emptyFolder(folder);
  const destination = join(folder, 'entry.png');
  writeFileSync(destination, source);
  const placedSize = statSync(destination).size;
  if (placedSize !== source.length) {
    throw new Error(
      `entry.png size drifted on disk: ${placedSize} bytes on disk versus ${source.length} in memory`,
    );
  }
  const delivered = readFileSync(destination);
  if (!delivered.equals(source)) {
    throw new Error(
      `entry.png did not land intact: wrote ${delivered.length} bytes from a ${source.length} byte source`,
    );
  }
  console.log(`wrote ${destination} (${delivered.length} bytes)`);
}

deliverCover();
