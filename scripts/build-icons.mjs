// Génère les icônes PWA (192, 512, maskable 512, favicon.svg) à partir du
// tracé KanjiVG de あ. À lancer après build-kana-strokes.mjs.
import fs from 'node:fs/promises';
import sharp from 'sharp';

const strokes = JSON.parse(await fs.readFile('src/data/generated/kana-strokes.json', 'utf8'));
const a = strokes['あ'];
if (!a) throw new Error('tracé de あ introuvable — lancer build-kana-strokes.mjs d’abord');

const glyph = a
  .map(
    (d) =>
      `<path d="${d}" fill="none" stroke="#e05d3d" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  )
  .join('');

// pad : marge autour du viewBox 109x109 de KanjiVG ; rx : arrondi du fond.
function svg(pad, rx) {
  const total = 109 + 2 * pad;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}">` +
    `<rect width="${total}" height="${total}" rx="${rx}" fill="#16130f"/>` +
    `<g transform="translate(${pad},${pad})">${glyph}</g></svg>`
  );
}

await fs.mkdir('public/icons', { recursive: true });
await sharp(Buffer.from(svg(10, 22))).resize(192, 192).png().toFile('public/icons/icon-192.png');
await sharp(Buffer.from(svg(10, 22))).resize(512, 512).png().toFile('public/icons/icon-512.png');
// maskable : plein cadre, glyphe dans la zone sûre (80 % centraux)
await sharp(Buffer.from(svg(32, 0))).resize(512, 512).png().toFile('public/icons/icon-maskable-512.png');
await fs.writeFile('public/icons/favicon.svg', svg(10, 22));
console.log('icônes générées dans public/icons/');
