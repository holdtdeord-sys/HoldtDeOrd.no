#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(process.argv[2] ?? '.');
const SHARED = 'assets/site.css';
const IGNORED_DIRS = new Set(['.git', 'node_modules']);

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return IGNORED_DIRS.has(name) ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function declarations(css) {
  const result = [];
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selectors, body] of withoutComments.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    for (const selector of selectors.split(',').map((s) => s.trim().replace(/\s+/g, ' ').replace(/::?after/, ':after').replace(/::?before/, ':before'))) {
      for (const decl of body.split(';').map((d) => d.trim().replace(/\s+/g, ' ')).filter(Boolean)) {
        result.push(`${selector} { ${decl.replace(/\s*:\s*/, ': ')} }`);
      }
    }
  }
  return result;
}

let shared;
try {
  shared = new Set(declarations(readFileSync(join(ROOT, SHARED), 'utf8')));
} catch {
  shared = new Set();
}

const errors = [];
for (const file of htmlFiles(ROOT)) {
  const html = readFileSync(file, 'utf8');
  for (const [, css] of html.matchAll(/<style>([\s\S]*?)<\/style>/g)) {
    const seen = new Set();
    for (const decl of declarations(css)) {
      if (shared.has(decl) && !seen.has(decl)) errors.push(`${relative(ROOT, file)}: ${decl}`);
      seen.add(decl);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} regel(er) i en sides <style> står allerede i ${SHARED}. Slett dem fra siden. Felles stil hører hjemme i ${SHARED}; en side som skal avvike, skriver bare det som er annerledes.`);
  process.exit(1);
}
console.log(`Ingen sider kopierer stil fra ${SHARED}.`);
