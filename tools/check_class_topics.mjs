#!/usr/bin/env node
// Drift gate: lesson-topics.ts and topic PNGs must match the generated manifest.
// usage: node tools/check_class_topics.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST_REL = 'src/data/lesson-topics.manifest.json';
const TS_REL = 'src/data/lesson-topics.ts';
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function jsString(text) {
  return text
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\n', '\\n')
    .replaceAll('\r', '\\r');
}

function assertEscape() {
  const samples = [
    ["a'b", "a\\'b"],
    ['a\\b', 'a\\\\b'],
    ['a\nb', 'a\\nb'],
    ['a\rb', 'a\\rb'],
    ['a\r\nb', 'a\\r\\nb'],
    ["a\\'b", "a\\\\\\'b"],
  ];
  for (const [input, expected] of samples) {
    const got = jsString(input);
    if (got !== expected) {
      throw new Error(`jsString ${JSON.stringify(input)} -> ${JSON.stringify(got)}`);
    }
  }
}

function tsCard(entry) {
  const slug = jsString(entry.slug);
  return [
    '  {',
    `    slug: '${slug}',`,
    `    title: '${jsString(entry.title)}',`,
    `    line: '${jsString(entry.line)}',`,
    `    image: '/media/class/topics/${slug}.png',`,
    `    imageAlt: '${jsString(entry.image_alt)}',`,
    '  },',
  ].join('\n');
}

function tsToolbox(entry) {
  const slug = jsString(entry.slug);
  return [
    'export const toolboxTopic: LessonTopic = {',
    `  slug: '${slug}',`,
    `  title: '${jsString(entry.title)}',`,
    `  line: '${jsString(entry.line)}',`,
    `  image: '/media/class/topics/${slug}.png',`,
    `  imageAlt: '${jsString(entry.image_alt)}',`,
    '};',
  ].join('\n');
}

function renderTs(manifest) {
  const lessons = manifest.cards.filter((entry) => entry.toolbox === false);
  const toolbox = manifest.cards.find((entry) => entry.toolbox === true);
  const parts = [
    'export interface LessonTopic {',
    '  slug: string;',
    '  title: string;',
    '  line: string;',
    '  image: string;',
    '  imageAlt: string;',
    '}',
    '',
    'export const lessonTopics: LessonTopic[] = [',
    ...lessons.map(tsCard),
    '];',
    '',
    tsToolbox(toolbox),
  ];
  return `${parts.join('\n')}\n`;
}

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel));
}

function loadManifest() {
  const file = path.join(ROOT, MANIFEST_REL);
  if (!fs.existsSync(file)) {
    console.log(`missing manifest: ${MANIFEST_REL}`);
    return null;
  }
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (err) {
    console.log(`bad manifest: ${MANIFEST_REL} (${err.code || err.message})`);
    return null;
  }
  try {
    const parsed = JSON.parse(text);
    if (parsed === null) {
      console.log(`bad manifest: ${MANIFEST_REL}`);
      return null;
    }
    return parsed;
  } catch {
    console.log(`bad manifest: ${MANIFEST_REL}`);
    return null;
  }
}

function nonEmptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

function shapeProblems(manifest) {
  const problems = [];
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return ['manifest is not an object'];
  }
  if (!Array.isArray(manifest.cards)) {
    return ['manifest cards is not a list'];
  }
  const cards = manifest.cards;
  cards.forEach((card, index) => {
    const where = `card ${index}`;
    if (!card || typeof card !== 'object' || Array.isArray(card)) {
      problems.push(`${where}: not an object`);
      return;
    }
    if (!nonEmptyString(card.slug) || !SLUG.test(card.slug)) {
      problems.push(`${where}: bad slug`);
    }
    for (const field of ['title', 'line', 'image_source', 'image_alt']) {
      if (!nonEmptyString(card[field])) problems.push(`${where}: bad ${field}`);
    }
    if (typeof card.toolbox !== 'boolean') problems.push(`${where}: toolbox is not a boolean`);
  });
  const slugs = cards.filter((card) => card && nonEmptyString(card.slug)).map((card) => card.slug);
  if (new Set(slugs).size !== slugs.length) problems.push('duplicate card slug');
  const lessons = cards.filter((card) => card && card.toolbox === false);
  const boxes = cards.filter((card) => card && card.toolbox === true);
  if (boxes.length !== 1) problems.push(`expected exactly one toolbox card, found ${boxes.length}`);
  if (cards.length === 0 || !cards[0] || cards[0].toolbox !== false) {
    problems.push('manifest cards do not start with a non-toolbox card');
  }
  if (typeof manifest.lesson_count !== 'number' || manifest.lesson_count !== lessons.length) {
    problems.push(
      `lesson_count is ${JSON.stringify(manifest.lesson_count)}, non-toolbox cards are ${lessons.length}`,
    );
  }
  const boxSlug = boxes.length === 1 ? boxes[0].slug : undefined;
  if (boxes.length === 1 && manifest.toolbox !== boxSlug) {
    problems.push(
      `manifest.toolbox is ${JSON.stringify(manifest.toolbox)}, toolbox card slug is ${JSON.stringify(boxSlug)}`,
    );
  }
  return problems;
}

function renderable(manifest) {
  if (!manifest || !Array.isArray(manifest.cards)) return false;
  const boxes = manifest.cards.filter((card) => card && card.toolbox === true);
  if (boxes.length !== 1) return false;
  return manifest.cards.every(
    (card) =>
      card &&
      nonEmptyString(card.slug) &&
      SLUG.test(card.slug) &&
      nonEmptyString(card.title) &&
      nonEmptyString(card.line) &&
      nonEmptyString(card.image_alt) &&
      typeof card.toolbox === 'boolean',
  );
}

function firstDiff(expected, actual) {
  const expLines = expected.split('\n');
  const actLines = actual.split('\n');
  const count = Math.max(expLines.length, actLines.length);
  for (let i = 0; i < count; i += 1) {
    if (expLines[i] !== actLines[i]) {
      const got = actLines[i] === undefined ? '<missing>' : JSON.stringify(actLines[i]);
      const want = expLines[i] === undefined ? '<missing>' : JSON.stringify(expLines[i]);
      return `${TS_REL}:${i + 1}: expected ${want} got ${got}`;
    }
  }
  return `${TS_REL}: bytes differ`;
}

function imageProblems(cards) {
  const problems = [];
  for (const card of cards) {
    if (!card || !nonEmptyString(card.slug) || !SLUG.test(card.slug)) continue;
    const rel = `public/media/class/topics/${card.slug}.png`;
    const file = path.join(ROOT, 'public', 'media', 'class', 'topics', `${card.slug}.png`);
    let fh;
    try {
      fh = fs.openSync(file, 'r');
      const buf = Buffer.alloc(8);
      const n = fs.readSync(fh, buf, 0, 8, 0);
      if (n !== 8 || !buf.equals(PNG_SIG)) problems.push(`not a PNG: ${rel}`);
    } catch (err) {
      if (err.code === 'ENOENT') problems.push(`missing image: ${rel}`);
      else problems.push(`unreadable image: ${rel} (${err.code || err.message})`);
    } finally {
      if (fh !== undefined) fs.closeSync(fh);
    }
  }
  return problems;
}

function main() {
  assertEscape();
  const manifest = loadManifest();
  if (manifest === null) return 2;
  const tsPath = path.join(ROOT, TS_REL);
  if (!fs.existsSync(tsPath)) {
    console.log(`missing lesson topics: ${TS_REL}`);
    return 2;
  }
  let actual;
  try {
    actual = readText(TS_REL);
  } catch (err) {
    console.log(`bad lesson topics: ${TS_REL} (${err.code || err.message})`);
    return 2;
  }
  const problems = shapeProblems(manifest);
  if (renderable(manifest)) {
    const expected = Buffer.from(renderTs(manifest), 'utf8');
    if (!actual.equals(expected)) problems.push(firstDiff(expected.toString('utf8'), actual.toString('utf8')));
  }
  if (Array.isArray(manifest.cards)) problems.push(...imageProblems(manifest.cards));
  if (problems.length) {
    for (const line of problems) console.log(line);
    return 1;
  }
  const lessons = manifest.cards.filter((card) => card.toolbox === false).length;
  console.log(`class topics OK: ${lessons} lessons + 1 toolbox, ${manifest.cards.length} images`);
  return 0;
}

try {
  process.exit(main());
} catch (err) {
  console.log(`class topics check broken: ${err.message}`);
  process.exit(2);
}
