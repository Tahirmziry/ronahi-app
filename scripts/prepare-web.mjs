import { cp, mkdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const out = new URL('../www/', import.meta.url);

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const entries = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'icons',
  'audio',
  'data'
];

for (const entry of entries) {
  await cp(
    new URL(entry, root),
    new URL(entry, out),
    { recursive: true }
  );
}

console.log('Ronahî web assets prepared successfully.');
