// The Pillow's Alibi — make.fun program/v1 entrypoint.
// The pillow is not a babysitter, and this morning it collected
// two hours of rent for a night of being drooled on.
// Deterministic: no network, no clock, no randomness. The same
// bytes land in entry.txt on every run, on every machine.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LINE =
  'I\'m a pillow, not your babysitter: you drool on me every night, so this morning I collected two hours of rent.';

function fail(message: string): never {
  console.error(`gate fail: ${message}`);
  process.exit(1);
}

function checkLine(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 200) fail(`entry is ${chars} characters, must be 1..200`);
  if (text.includes('\n')) fail('entry must be a single line');
  if (text.trim().length === 0) fail('entry must not be blank');
  if (text !== text.trim()) fail('entry must not carry edge whitespace');
  if (text.includes('  ')) fail('entry must not carry double spaces');
  if (/[\u0000-\u001f\u007f]/.test(text)) fail('entry contains control characters');
  if (!text.includes('not your babysitter')) fail('line must deny babysitting');
  if (!text.includes('drool')) fail('line must name the drool');
  if (!text.includes('rent')) fail('line must collect the rent');
  if (!text.endsWith('.')) fail('line must end with a full stop');
  return chars;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, LINE + '\n', 'utf8');

// Read back exactly what was written and enforce the gate on it.
const written = readFileSync(outPath, 'utf8');
if (!written.endsWith('\n')) fail('entry.txt must end with a newline');
const text = written.slice(0, -1);
const chars = checkLine(text);
// Extra guard: the rent amount makes the alibi concrete.
if (!text.includes('two hours of rent')) fail('line must keep the rent amount');
if (text.split(' ').length < 12) fail('line is too thin for the brief');
console.log(`entry.txt written: ${chars}/200 characters`);
console.log(text);
