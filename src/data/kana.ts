import type { Deck, KanaCard, KanaVariant, Script } from './types';

// Deck kana complet : hiragana + katakana, base, dakuten, handakuten,
// yōon, sokuon, chōonpu et combinaisons katakana étendues.
// Les katakana standards sont dérivés des hiragana par décalage Unicode
// (+0x60), ce qui garantit la cohérence glyphe/romaji entre les deux scripts.

type Item = [glyph: string, romaji: string, label?: string, note?: string];

interface RowDef {
  family: string;
  items: Item[];
}

const BASE_ROWS: RowDef[] = [
  {
    family: 'voyelles',
    items: [
      ['あ', 'a'],
      ['い', 'i'],
      ['う', 'u'],
      ['え', 'e'],
      ['お', 'o'],
    ],
  },
  {
    family: 'k',
    items: [
      ['か', 'ka'],
      ['き', 'ki'],
      ['く', 'ku'],
      ['け', 'ke'],
      ['こ', 'ko'],
    ],
  },
  {
    family: 's',
    items: [
      ['さ', 'sa'],
      ['し', 'shi', undefined, 'Se lit « shi », jamais « si ».'],
      ['す', 'su', undefined, 'Le u final est souvent à peine prononcé : です ≈ « dess ».'],
      ['せ', 'se'],
      ['そ', 'so'],
    ],
  },
  {
    family: 't',
    items: [
      ['た', 'ta'],
      ['ち', 'chi', undefined, 'Se lit « tchi », jamais « ti ».'],
      ['つ', 'tsu', undefined, 'Se lit « tsou ». À ne pas confondre avec le petit っ.'],
      ['て', 'te'],
      ['と', 'to'],
    ],
  },
  {
    family: 'n',
    items: [
      ['な', 'na'],
      ['に', 'ni'],
      ['ぬ', 'nu'],
      ['ね', 'ne'],
      ['の', 'no'],
    ],
  },
  {
    family: 'h',
    items: [
      ['は', 'ha', undefined, 'Comme particule de thème, se lit « wa » : こんにちは.'],
      ['ひ', 'hi'],
      ['ふ', 'fu', undefined, 'Entre « fou » et « hou » — soufflé, sans mordre la lèvre.'],
      ['へ', 'he', undefined, 'Comme particule de direction, se lit « e » : とうきょうへ.'],
      ['ほ', 'ho'],
    ],
  },
  {
    family: 'm',
    items: [
      ['ま', 'ma'],
      ['み', 'mi'],
      ['む', 'mu'],
      ['め', 'me'],
      ['も', 'mo'],
    ],
  },
  {
    family: 'y',
    items: [
      ['や', 'ya'],
      ['ゆ', 'yu'],
      ['よ', 'yo'],
    ],
  },
  {
    family: 'r',
    items: [
      ['ら', 'ra'],
      ['り', 'ri'],
      ['る', 'ru'],
      ['れ', 're'],
      ['ろ', 'ro'],
    ],
  },
  {
    family: 'w',
    items: [
      ['わ', 'wa'],
      ['を', 'o', 'o (wo)', 'Uniquement comme particule d’objet ; se prononce « o ».'],
    ],
  },
  {
    family: 'nn',
    items: [['ん', 'n', undefined, 'Seule consonne isolée ; ferme la syllabe : こんばんは.']],
  },
];

const DAKUTEN_ROWS: RowDef[] = [
  {
    family: 'g',
    items: [
      ['が', 'ga'],
      ['ぎ', 'gi'],
      ['ぐ', 'gu'],
      ['げ', 'ge'],
      ['ご', 'go'],
    ],
  },
  {
    family: 'z',
    items: [
      ['ざ', 'za'],
      ['じ', 'ji'],
      ['ず', 'zu'],
      ['ぜ', 'ze'],
      ['ぞ', 'zo'],
    ],
  },
  {
    family: 'd',
    items: [
      ['だ', 'da'],
      ['ぢ', 'ji', 'ji (di)', 'Rare ; même son que じ. Surtout dans ちぢむ, はなぢ.'],
      ['づ', 'zu', 'zu (du)', 'Rare ; même son que ず. Surtout dans つづく.'],
      ['で', 'de'],
      ['ど', 'do'],
    ],
  },
  {
    family: 'b',
    items: [
      ['ば', 'ba'],
      ['び', 'bi'],
      ['ぶ', 'bu'],
      ['べ', 'be'],
      ['ぼ', 'bo'],
    ],
  },
];

const HANDAKUTEN_ROW: RowDef = {
  family: 'p',
  items: [
    ['ぱ', 'pa'],
    ['ぴ', 'pi'],
    ['ぷ', 'pu'],
    ['ぺ', 'pe'],
    ['ぽ', 'po'],
  ],
};

// Yōon : consonne en -i + petit ゃ/ゅ/ょ. [base, [ya, yu, yo]]
const YOON_DEFS: [string, [string, string, string]][] = [
  ['き', ['kya', 'kyu', 'kyo']],
  ['し', ['sha', 'shu', 'sho']],
  ['ち', ['cha', 'chu', 'cho']],
  ['に', ['nya', 'nyu', 'nyo']],
  ['ひ', ['hya', 'hyu', 'hyo']],
  ['み', ['mya', 'myu', 'myo']],
  ['り', ['rya', 'ryu', 'ryo']],
  ['ぎ', ['gya', 'gyu', 'gyo']],
  ['じ', ['ja', 'ju', 'jo']],
  ['び', ['bya', 'byu', 'byo']],
  ['ぴ', ['pya', 'pyu', 'pyo']],
];
const SMALL_YAYUYO = ['ゃ', 'ゅ', 'ょ'];

// Combinaisons katakana étendues, fréquentes dans les mots d'emprunt.
const EXTENDED_KATAKANA: Item[] = [
  ['ファ', 'fa', undefined, 'ファミレス (family restaurant)'],
  ['フィ', 'fi', undefined, 'フィルム (pellicule)'],
  ['フェ', 'fe', undefined, 'カフェ (café)'],
  ['フォ', 'fo', undefined, 'フォーク (fourchette)'],
  ['ティ', 'ti', undefined, 'ティー (thé), パーティー'],
  ['ディ', 'di', undefined, 'ディナー (dîner)'],
  ['ウィ', 'wi', undefined, 'ウィスキー s’écrit aussi ウイスキー'],
  ['ウェ', 'we', undefined, 'ウェブ (web)'],
  ['ウォ', 'wo', undefined, 'ウォーター (eau)'],
  ['シェ', 'she', undefined, 'シェフ (chef)'],
  ['ジェ', 'je', undefined, 'ジェット (jet)'],
  ['チェ', 'che', undefined, 'チェックイン (check-in)'],
];

// Pièges visuels classiques, regroupés délibérément pour servir de
// distracteurs prioritaires dans le QCM.
const CONFUSION_GROUPS: string[][] = [
  // hiragana
  ['あ', 'お'],
  ['い', 'り'],
  ['き', 'さ', 'ち'],
  ['ぬ', 'め'],
  ['ね', 'れ', 'わ'],
  ['る', 'ろ'],
  ['は', 'ほ'],
  ['ま', 'も'],
  // katakana
  ['シ', 'ツ'],
  ['ソ', 'ン'],
  ['ウ', 'ワ', 'フ'],
  ['ク', 'タ', 'ケ'],
  ['チ', 'テ'],
  ['ナ', 'メ'],
  ['ス', 'ヌ'],
  ['コ', 'ユ'],
  ['ル', 'レ'],
];

const confusionByGlyph = new Map<string, string>();
for (const group of CONFUSION_GROUPS) {
  const id = group.join('');
  for (const glyph of group) confusionByGlyph.set(glyph, id);
}

/** Hiragana → katakana par décalage Unicode (valable pour tous les kana standards). */
export function toKatakana(hiragana: string): string {
  return [...hiragana]
    .map((ch) => String.fromCodePoint(ch.codePointAt(0)! + 0x60))
    .join('');
}

function buildYoonRows(): RowDef[] {
  return YOON_DEFS.map(([base, romajis]) => ({
    family: `${base}-yoon`,
    items: SMALL_YAYUYO.map((small, i) => [base + small, romajis[i]] as Item),
  }));
}

let orderCounter = 0;

function makeCard(
  item: Item,
  script: Script,
  family: string,
  variant: KanaVariant,
): KanaCard {
  const [hiraGlyph, romaji, label, note] = item;
  const glyph = script === 'katakana' ? toKatakana(hiraGlyph) : hiraGlyph;
  // Les familles yōon sont indexées par leur base dans le script courant.
  const scriptFamily =
    script === 'katakana' && variant === 'yoon'
      ? toKatakana(family[0]) + family.slice(1)
      : family;
  return {
    id: `kana:${glyph}`,
    deckId: 'kana',
    kind: 'kana',
    skill: 'recognition',
    order: orderCounter++,
    glyph,
    romaji,
    label,
    script,
    family: scriptFamily,
    variant,
    confusionGroup: confusionByGlyph.get(glyph),
    // Les notes des lignes partagées parlent du hiragana (particules は/へ/を,
    // exemples en hiragana) : elles seraient fausses sur la carte katakana.
    note: script === 'hiragana' ? note : undefined,
  };
}

function rowsToCards(rows: RowDef[], script: Script, variant: KanaVariant): KanaCard[] {
  return rows.flatMap((row) => row.items.map((item) => makeCard(item, script, row.family, variant)));
}

function specialCard(script: Script, glyph: string, romaji: string, label: string, note: string): KanaCard {
  return {
    id: `kana:${glyph}`,
    deckId: 'kana',
    kind: 'kana',
    skill: 'recognition',
    order: orderCounter++,
    glyph,
    romaji,
    label,
    script,
    family: 'special',
    variant: 'special',
    note,
  };
}

function buildDeck(): KanaCard[] {
  const cards: KanaCard[] = [];
  // 1. Bases hiragana puis katakana : le vrai travail de remise à niveau.
  cards.push(...rowsToCards(BASE_ROWS, 'hiragana', 'base'));
  cards.push(...rowsToCards(BASE_ROWS, 'katakana', 'base'));
  // 2. Dakuten / handakuten (dérivés des bases, mémorisation rapide).
  cards.push(...rowsToCards(DAKUTEN_ROWS, 'hiragana', 'dakuten'));
  cards.push(...rowsToCards([HANDAKUTEN_ROW], 'hiragana', 'handakuten'));
  cards.push(...rowsToCards(DAKUTEN_ROWS, 'katakana', 'dakuten'));
  cards.push(...rowsToCards([HANDAKUTEN_ROW], 'katakana', 'handakuten'));
  // 3. Signes spéciaux.
  cards.push(
    specialCard(
      'hiragana',
      'っ',
      'sokuon',
      'petit tsu (double consonne)',
      'Double la consonne suivante : きって = kitte. Marque un arrêt bref.',
    ),
    specialCard(
      'katakana',
      'ッ',
      'sokuon',
      'petit tsu (double consonne)',
      'Comme っ : double la consonne suivante. ベッド = beddo.',
    ),
    specialCard(
      'katakana',
      'ー',
      'chōonpu',
      'trait long (allonge la voyelle)',
      'Allonge la voyelle précédente : コーヒー = kōhī. Katakana surtout.',
    ),
  );
  // 4. Yōon hiragana puis katakana.
  cards.push(...rowsToCards(buildYoonRows(), 'hiragana', 'yoon'));
  cards.push(...rowsToCards(buildYoonRows(), 'katakana', 'yoon'));
  // 5. Combinaisons katakana étendues (mots d'emprunt).
  cards.push(
    ...EXTENDED_KATAKANA.map((item) => {
      const [glyph, romaji, label, note] = item;
      return {
        id: `kana:${glyph}`,
        deckId: 'kana' as const,
        kind: 'kana' as const,
        skill: 'recognition' as const,
        order: orderCounter++,
        glyph,
        romaji,
        label,
        script: 'katakana' as const,
        family: 'etendu',
        variant: 'etendu' as const,
        note,
      };
    }),
  );
  return cards;
}

export const KANA_CARDS: readonly KanaCard[] = buildDeck();

export const KANA_DECK: Deck = { id: 'kana', name: 'Kana', order: 0 };

/** Libellé affiché pour les choix et réponses du QCM. */
export function kanaLabel(card: KanaCard): string {
  return card.label ?? card.romaji;
}

/** Libellés français des familles, pour la consultation. */
export const FAMILY_LABELS: Record<string, string> = {
  voyelles: 'Voyelles',
  k: 'Ligne K',
  s: 'Ligne S',
  t: 'Ligne T',
  n: 'Ligne N',
  h: 'Ligne H',
  m: 'Ligne M',
  y: 'Ligne Y',
  r: 'Ligne R',
  w: 'Ligne W',
  nn: 'ん',
  g: 'Ligne G (dakuten)',
  z: 'Ligne Z (dakuten)',
  d: 'Ligne D (dakuten)',
  b: 'Ligne B (dakuten)',
  p: 'Ligne P (handakuten)',
  special: 'Signes spéciaux',
  etendu: 'Combinaisons étendues',
};

export function familyLabel(family: string): string {
  const direct = FAMILY_LABELS[family];
  if (direct) return direct;
  const yoon = family.match(/^(.)-yoon$/);
  if (yoon) return `Yōon ${yoon[1]}`;
  return family;
}
