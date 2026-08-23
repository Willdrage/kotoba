// Télécharge Klee One (Google Fonts, licence OFL) puis produit un sous-ensemble
// woff2 : kana + ponctuation japonaise + ASCII + tous les KANJI réellement
// utilisés par le contenu (scannés dans src/data/*.ts). À relancer après tout
// ajout de kanji au contenu. Écrit aussi coverage.json (vérifié par les tests).
// Le TTF source est mis en cache dans vendor/fonts/ (ignoré par git).
import fs from 'node:fs/promises';
import path from 'node:path';
import subsetFont from 'subset-font';

const FONTS = [
  { url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/kleeone/KleeOne-Regular.ttf', out: 'KleeOne-Regular' },
  { url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/kleeone/KleeOne-SemiBold.ttf', out: 'KleeOne-SemiBold' },
];

const VENDOR = 'vendor/fonts';
const OUT = 'src/assets/fonts';

function range(from, to) {
  let s = '';
  for (let c = from; c <= to; c++) s += String.fromCodePoint(c);
  return s;
}

// Kanji réellement utilisés : scan récursif des fichiers de contenu
// (src/data/*.ts et les JSON générés, dont les leçons).
async function collectKanji() {
  const found = new Set();
  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (/\.(ts|json)$/.test(entry.name)) {
        const text = await fs.readFile(full, 'utf8');
        for (const m of text.matchAll(/[々一-鿿]/g)) found.add(m[0]);
      }
    }
  }
  await walk('src/data');
  return [...found].sort();
}

// ASCII + ponctuation CJK + hiragana + katakana (avec signes combinants) + ！？～ + kanji du contenu
const kanji = await collectKanji();
const TEXT =
  range(0x20, 0x7e) +
  range(0x3000, 0x303f) +
  range(0x3041, 0x3096) +
  range(0x3099, 0x309f) +
  range(0x30a0, 0x30ff) +
  '！？～' +
  kanji.join('');

await fs.mkdir(VENDOR, { recursive: true });
await fs.mkdir(OUT, { recursive: true });

await fs.writeFile(path.join(OUT, 'coverage.json'), JSON.stringify({ kanji: kanji.join('') }));
console.log(`${kanji.length} kanji inclus dans le sous-ensemble`);

for (const f of FONTS) {
  const ttfPath = path.join(VENDOR, `${f.out}.ttf`);
  let buf;
  try {
    buf = await fs.readFile(ttfPath);
  } catch {
    console.log('téléchargement', f.url);
    const res = await fetch(f.url);
    if (!res.ok) throw new Error(`${f.url} -> HTTP ${res.status}`);
    buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(ttfPath, buf);
  }
  const woff2 = await subsetFont(buf, TEXT, { targetFormat: 'woff2' });
  const outPath = path.join(OUT, `${f.out}.kana.woff2`);
  await fs.writeFile(outPath, woff2);
  console.log(outPath, `${(woff2.length / 1024).toFixed(1)} Ko`);
}
