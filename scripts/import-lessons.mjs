// Importe le programme produit par le workflow pédagogique :
// lit le fichier de sortie du workflow, valide l'intégrité (ids, couverture,
// doublons), et écrit src/data/generated/lessons.json.
// Usage : node scripts/import-lessons.mjs <fichier-sortie-workflow>
import fs from 'node:fs/promises';

const src = process.argv[2];
if (!src) throw new Error('usage : node scripts/import-lessons.mjs <fichier>');

const raw = JSON.parse(await fs.readFile(src, 'utf8'));
const { lessons, horsParcours } = raw.result ?? raw;
if (!lessons?.length) throw new Error('aucune leçon dans le fichier');

lessons.sort((a, b) => a.numero - b.numero);

// — collecte des ids existants depuis les fichiers de decks
const deckFiles = ['phrases.ts', 'verbs.ts', 'patterns.ts', 'niveau3.ts', 'niveau4.ts', 'vocab.ts'];
const KANA_RE = /[぀-ヿ〜！？・〜]/;
const existing = new Set();
// reconstruit les ids `prefix:kana` comme le font les usines de cartes
const factories = [
  [/\bp\('([^']*)',\s*'([^']*)'/g, 'phrase'],
  [/\be\('([^']*)',\s*'([^']*)'/g, 'phrase'],
  [/\bv\('([^']*)',\s*'([^']*)'/g, 'verbe'],
  [/\bm\('([^']*)',\s*'([^']*)'/g, 'motif'],
  [/\bg\('([^']*)',\s*'([^']*)'/g, 'motif'],
  [/\bc\('([^']*)',\s*'([^']*)'/g, 'vocab'],
  [/\bw\('([^']*)',\s*'([^']*)'/g, 'vocab'],
  [/\bpart\('([^']*)',\s*'([^']*)'/g, 'part'],
];
for (const f of deckFiles) {
  const text = await fs.readFile(`src/data/${f}`, 'utf8');
  for (const [re, prefix] of factories) {
    for (const m of text.matchAll(re)) {
      if (KANA_RE.test(m[2])) existing.add(`${prefix}:${m[2]}`);
    }
  }
}
console.log(`${existing.size} ids existants reconstruits depuis les decks`);

// — ids des nouvelles cartes de leçon
const newIds = new Set();
for (const l of lessons) {
  for (const c of l.newCards ?? []) {
    const id = `lecon:${c.kana}`;
    if (newIds.has(id)) console.error(`DOUBLON nouvelle carte : ${id}`);
    newIds.add(id);
  }
}

// — validation des références et de la couverture
const problems = [];
const usage = new Map();
for (const l of lessons) {
  for (const s of l.steps) {
    if (s.kind !== 'cards') continue;
    for (const id of s.cardIds) {
      if (!existing.has(id) && !newIds.has(id)) problems.push(`${l.id} : id inconnu ${id}`);
      usage.set(id, (usage.get(id) ?? 0) + 1);
    }
  }
}
for (const id of horsParcours) {
  if (!existing.has(id)) problems.push(`horsParcours : id inconnu ${id}`);
  if (usage.has(id)) problems.push(`${id} à la fois en leçon et horsParcours`);
}
for (const [id, n] of usage) {
  if (n > 1) problems.push(`${id} utilisé ${n} fois`);
}
const uncovered = [...existing].filter((id) => !usage.has(id) && !horsParcours.includes(id));
for (const id of uncovered) problems.push(`carte orpheline (ni leçon ni horsParcours) : ${id}`);
const unusedNew = [...newIds].filter((id) => !usage.has(id));
for (const id of unusedNew) problems.push(`nouvelle carte jamais référencée : ${id}`);

console.log(`${lessons.length} leçons · ${usage.size} cartes en leçon · ${horsParcours.length} hors parcours · ${newIds.size} nouvelles`);
if (problems.length) {
  console.error(`\n${problems.length} PROBLÈMES :`);
  for (const p of problems) console.error(' -', p);
}

await fs.writeFile(
  'src/data/generated/lessons.json',
  JSON.stringify({ lessons, horsParcours }, null, 1),
);
console.log('\nécrit : src/data/generated/lessons.json');
process.exit(problems.length ? 1 : 0);
