// Récupère les SVG KanjiVG (licence CC BY-SA) de tous les kana et en extrait
// les tracés (ordre des traits = ordre des <path> dans le document).
// Produit src/data/generated/kana-strokes.json, embarqué dans le bundle.
// Les SVG sources sont mis en cache dans vendor/kanjivg/ (ignoré par git).
import fs from 'node:fs/promises';
import path from 'node:path';

const codes = [];
for (let c = 0x3041; c <= 0x3096; c++) codes.push(c); // hiragana (y compris petits)
for (let c = 0x30a1; c <= 0x30fa; c++) codes.push(c); // katakana (y compris petits, ヴ)
codes.push(0x30fc); // ー chōonpu

const VENDOR = 'vendor/kanjivg';
const OUT = 'src/data/generated/kana-strokes.json';
await fs.mkdir(VENDOR, { recursive: true });
await fs.mkdir(path.dirname(OUT), { recursive: true });

async function fetchSvg(code) {
  const name = `${code.toString(16).padStart(5, '0')}.svg`;
  const cache = path.join(VENDOR, name);
  try {
    return await fs.readFile(cache, 'utf8');
  } catch {
    /* pas en cache */
  }
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${name}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const txt = await res.text();
  await fs.writeFile(cache, txt);
  return txt;
}

const result = {};
const missing = [];
const queue = [...codes];

async function worker() {
  while (queue.length) {
    const code = queue.shift();
    const ch = String.fromCodePoint(code);
    const svg = await fetchSvg(code);
    if (!svg) {
      missing.push(ch);
      continue;
    }
    const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
    if (paths.length) result[ch] = paths;
    else missing.push(ch);
  }
}

await Promise.all(Array.from({ length: 8 }, worker));

const ordered = Object.fromEntries(
  Object.entries(result).sort((a, b) => a[0].codePointAt(0) - b[0].codePointAt(0)),
);
await fs.writeFile(OUT, JSON.stringify(ordered));
console.log('kana avec tracés :', Object.keys(ordered).length);
console.log('manquants :', missing.join(' ') || 'aucun');
