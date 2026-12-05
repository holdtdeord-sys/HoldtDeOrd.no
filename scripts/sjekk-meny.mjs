#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve, posix } from 'node:path';

const ROOT = resolve(process.argv[2] ?? '.');
const REFERENCE = 'index.html';
const BASE = '/HoldtDeOrd.no/';
const IGNORED_DIRS = new Set(['.git', 'node_modules']);

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return IGNORED_DIRS.has(name) ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function sitePath(file, url) {
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url)) return url;
  const from = posix.join('/', relative(ROOT, dirname(file)).split('\\').join('/'));
  const path = url.startsWith(BASE) ? '/' + url.slice(BASE.length) : posix.normalize(posix.join(from, url));
  return path.replace(/\/index\.html$/, '/');
}

function normalize(file, block) {
  return block
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s+aria-current="page"/g, '')
    .replace(/class="([^"]*)"/g, (_, c) => `class="${c.split(/\s+/).filter((t) => t && t !== 'active').join(' ')}"`)
    .replace(/href="([^"]*)"/g, (_, url) => `href="${sitePath(file, url)}"`)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function frame(file) {
  const html = readFileSync(file, 'utf8');
  return {
    nav: html.match(/<nav[\s\S]*?<\/nav>/)?.[0],
    footer: html.match(/<footer[\s\S]*?<\/footer>/)?.[0],
  };
}

const reference = frame(join(ROOT, REFERENCE));
const errors = [];
for (const file of htmlFiles(ROOT)) {
  const page = frame(file);
  if (!page.nav && !page.footer) continue;
  for (const part of ['nav', 'footer']) {
    const name = relative(ROOT, file);
    if (!page[part]) {
      errors.push(`${name}: mangler <${part}>`);
      continue;
    }
    const want = normalize(join(ROOT, REFERENCE), reference[part]);
    const got = normalize(file, page[part]);
    const i = want.findIndex((line, j) => line !== got[j]);
    if (i !== -1 || got.length !== want.length) {
      const at = i === -1 ? want.length : i;
      errors.push(`${name}: <${part}> avviker fra ${REFERENCE}\n  ${REFERENCE}: ${want[at] ?? '(slutt)'}\n  ${name}: ${got[at] ?? '(slutt)'}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\nMeny og bunntekst skal være like på alle sider. ${REFERENCE} er fasit: endre menyen der og på alle sidene i samme commit. Bare stier (../../, /HoldtDeOrd.no/), «active» og aria-current="page" kan være forskjellige.`);
  process.exit(1);
}
console.log(`Meny og bunntekst er like på alle sider (fasit: ${REFERENCE}).`);
