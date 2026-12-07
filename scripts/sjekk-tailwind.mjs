#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.argv[2] ?? '.');
const COMMITTED = join(ROOT, 'assets/tailwind.css');
const dir = mkdtempSync(join(tmpdir(), 'tailwind-'));
const fresh = join(dir, 'tailwind.css');

try {
  execFileSync(
    join(ROOT, 'node_modules/.bin/tailwindcss'),
    ['--postcss', '-c', 'tailwind.config.js', '-i', 'src/tailwind.css', '-o', fresh, '--minify'],
    { cwd: ROOT, stdio: 'pipe' },
  );
  if (readFileSync(fresh, 'utf8') !== readFileSync(COMMITTED, 'utf8')) {
    console.error('assets/tailwind.css er ikke det `npm run build` lager av sidene som ligger i repoet.\nKjør `npm run build` og commit assets/tailwind.css sammen med HTML-endringen.');
    process.exit(1);
  }
  console.log('assets/tailwind.css er bygget fra sidene som ligger i repoet.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
