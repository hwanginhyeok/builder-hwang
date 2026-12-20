#!/usr/bin/env node
// Release gate: fail when the built public site contains a forbidden term (t851).
//
// usage: node tools/check_public_terms.mjs [DIST_DIR] [TERMS_FILE]
// Scans text files under DIST_DIR case-insensitively and exits 1 on any hit,
// 2 when no built HTML exists yet, and 0 when clean.
import fs from 'node:fs';
import path from 'node:path';

const TEXT_SUFFIXES = new Set(['.html', '.xml', '.txt', '.json', '.js', '.mjs', '.css', '.svg']);

function loadTerms(file) {
  return fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => new RegExp(line, 'i'));
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

function scan(root, terms, allowedOrigin) {
  const files = [...walk(root)].sort();
  const hits = [];
  let hasHtml = false;
  let allowedCount = 0;
  for (const file of files) {
    const suffix = path.extname(file).toLowerCase();
    if (suffix === '.html') hasHtml = true;
    if (!TEXT_SUFFIXES.has(suffix)) continue;
    let text = fs.readFileSync(file, 'utf8');
    if (allowedOrigin) {
      const parts = text.split(allowedOrigin);
      if (parts.length > 1) {
        allowedCount += parts.length - 1;
        text = parts.join('');
      }
    }
    for (const term of terms) {
      const global = new RegExp(term.source, term.flags.includes('g') ? term.flags : `${term.flags}g`);
      for (const match of text.matchAll(global)) {
        const start = Math.max(0, match.index - 40);
        const context = text
          .slice(start, match.index + match[0].length + 40)
          .replace(/\s+/g, ' ')
          .trim();
        hits.push([file, term.source, context]);
      }
    }
  }
  return { hits, hasHtml, allowedCount };
}

function main(argv) {
  const dist = argv[2] || 'dist';
  const termsFile = argv[3] || 'tools/forbidden-terms.txt';
  if (!fs.existsSync(dist)) {
    console.log(`public-terms gate: ${dist} does not exist; build first`);
    return 2;
  }
  const allowedOrigin = process.env.PUBLIC_INTAKE_API_BASE || '';
  const { hits, hasHtml, allowedCount } = scan(dist, loadTerms(termsFile), allowedOrigin);
  if (allowedOrigin) {
    console.log(`allowed: PUBLIC_INTAKE_API_BASE origin (${allowedCount} occurrence(s))`);
  }
  if (!hasHtml) {
    console.log(`public-terms gate: no built HTML under ${dist}; build first`);
    return 2;
  }
  for (const [file, pattern, context] of hits) {
    console.log(`${file}: /${pattern}/ ... ${context}`);
  }
  console.log(`public-terms gate: ${hits.length} hit(s)`);
  return hits.length ? 1 : 0;
}

process.exit(main(process.argv));
