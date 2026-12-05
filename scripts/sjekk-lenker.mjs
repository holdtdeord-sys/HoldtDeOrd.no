#!/usr/bin/env node
// Sidene publiseres på https://holdtdeord-sys.github.io/HoldtDeOrd.no/, så /HoldtDeOrd.no/ er repoets rot.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';

const ROOT = resolve(process.argv[2] ?? '.');
const BASE = '/HoldtDeOrd.no/';
const IGNORED_DIRS = new Set(['.git', 'node_modules']);

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return IGNORED_DIRS.has(name) ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function isExternal(url) {
  return /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url) || url === '' || url.includes('${');
}

function targetPath(file, url) {
  const path = decodeURIComponent(url.split(/[?#]/)[0]);
  if (path === '') return null;
  if (path.startsWith(BASE)) return join(ROOT, path.slice(BASE.length));
  if (path.startsWith('/')) return { error: `rotrelativ lenke må starte med ${BASE}` };
  return join(dirname(file), path);
}

function exists(path) {
  if (!existsSync(path)) return false;
  return statSync(path).isFile() || existsSync(join(path, 'index.html'));
}

const errors = [];
for (const file of htmlFiles(ROOT)) {
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    for (const [, url] of line.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (isExternal(url)) continue;
      const target = targetPath(file, url);
      if (target === null) continue;
      const where = `${relative(ROOT, file)}:${i + 1}`;
      if (target.error) errors.push(`${where}: "${url}" – ${target.error}`);
      else if (!exists(target)) errors.push(`${where}: "${url}" peker til ${relative(ROOT, target) || '.'}, som ikke finnes`);
    }
  });
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} ødelagt(e) intern(e) lenke(r). Lenker er relative til filen de står i (fra saker/dokumenter/ blir det ../../), eller starter med ${BASE}.`);
  process.exit(1);
}
console.log('Alle interne lenker peker til filer som finnes.');
