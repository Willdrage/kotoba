// Vérification de cohérence kana ↔ romaji (utilisée par les tests de données).
// Construit, à partir du kana (source de vérité), une expression régulière
// tolérante (particules は/へ/を, voyelles longues, ん) et la confronte au
// romaji déclaré. Attrape les fautes de frappe dans les decks.

const SINGLES: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'wo',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
};

const YOON_BASE: Record<string, string> = {
  き: 'ky', し: 'sh', ち: 'ch', に: 'ny', ひ: 'hy', み: 'my', り: 'ry',
  ぎ: 'gy', じ: 'j', ぢ: 'j', び: 'by', ぴ: 'py',
};
const SMALL_VOWELS: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };

// Combinaisons katakana étendues (petites voyelles) — en hiragana décalé.
const EXTENDED: Record<string, string> = {
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo',
  てぃ: 'ti', でぃ: 'di',
  うぃ: 'wi', うぇ: 'we', うぉ: 'wo',
  しぇ: 'she', じぇ: 'je', ちぇ: 'che',
};

const MACRONS: Record<string, string> = { ā: 'a', ī: 'i', ū: 'u', ē: 'e', ō: 'o' };

/** Normalise un romaji déclaré : minuscules, macrons → voyelle + ː, lettres seules. */
export function normalizeRomaji(romaji: string): string {
  let s = romaji.toLowerCase();
  for (const [macron, base] of Object.entries(MACRONS)) {
    s = s.replaceAll(macron, `${base}ː`);
  }
  return s.replace(/[^a-zː]/g, '');
}

function toHiragana(ch: string): string {
  const cp = ch.codePointAt(0)!;
  // katakana (hors ー) → hiragana
  if (cp >= 0x30a1 && cp <= 0x30f6) return String.fromCodePoint(cp - 0x60);
  return ch;
}

/** Construit la regex de correspondance pour une chaîne kana. */
export function kanaPattern(kana: string): RegExp {
  const chars = [...kana].map(toHiragana).filter((c) => SINGLES[c] || SMALL_VOWELS[c] || 'ゃゅょぁぃぅぇぉっんー'.includes(c));
  const parts: string[] = [];
  let lastVowel = '';
  let sokuon = false;

  const push = (base: string, alternatives?: string[]) => {
    let prefix = '';
    if (sokuon) {
      prefix = base.startsWith('ch') ? 't' : base[0];
      sokuon = false;
    }
    if (alternatives && alternatives.length > 0) {
      parts.push(`${prefix}(${[base, ...alternatives].join('|')})`);
    } else {
      parts.push(prefix + base);
    }
    lastVowel = base[base.length - 1];
  };

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const next = chars[i + 1] ?? '';
    if (c === 'っ') {
      sokuon = true;
      continue;
    }
    if (c === 'ん') {
      parts.push('n');
      lastVowel = '';
      continue;
    }
    if (c === 'ー') {
      parts.push('ː');
      continue;
    }
    const ext = EXTENDED[c + next];
    if (ext) {
      push(ext);
      i++;
      continue;
    }
    if (SMALL_VOWELS[next] && YOON_BASE[c]) {
      push(YOON_BASE[c] + SMALL_VOWELS[next]);
      i++;
      continue;
    }
    const base = SINGLES[c];
    if (!base) continue;
    if (c === 'は') push(base, ['wa']);
    else if (c === 'へ') push(base, ['e']);
    else if (c === 'を') push(base, ['o']);
    else if (c === 'う' && (lastVowel === 'o' || lastVowel === 'u')) push('u', ['ː']);
    else if (c === 'お' && lastVowel === 'o') push('o', ['ː']);
    else if (c === 'い' && (lastVowel === 'e' || lastVowel === 'i')) push('i', ['ː']);
    else if (c === 'あ' && lastVowel === 'a') push('a', ['ː']);
    else push(base);
  }
  return new RegExp(`^${parts.join('')}$`);
}

/** true si le romaji déclaré correspond au kana. */
export function romajiMatchesKana(kana: string, romaji: string): boolean {
  return kanaPattern(kana).test(normalizeRomaji(romaji));
}
