import { ALL_CARDS } from './cards';
import { KANA_CARDS, toKatakana } from './kana';
import { HORS_PARCOURS_IDS } from './lecons';
import type { Card, KanaCard, Script } from './types';

// Le texte (phrases, verbes, motifs, vocabulaire) est organisé en LEÇONS
// progressives (src/data/lecons.ts) — les blocs ci-dessous couvrent le reste :
// les deux pistes kana (~5 min par bloc) et les rappels rejouables.
// Leçon : introduit les cartes puis les interroge — « faite » quand toutes
// ses cartes ont été vues. Exercice : drill rejouable à volonté.
export type Section = 'Hiragana' | 'Katakana' | 'Rappels';

export interface Block {
  id: string;
  title: string;
  section: Section;
  kind: 'lecon' | 'exercice';
  cards: Card[];
}

function byFamilies(script: Script, families: string[]): KanaCard[] {
  return KANA_CARDS.filter((c) => c.script === script && families.includes(c.family)).sort(
    (a, b) => a.order - b.order,
  );
}

function confusions(script: Script): KanaCard[] {
  return KANA_CARDS.filter((c) => c.script === script && c.confusionGroup !== undefined).sort(
    (a, b) => a.order - b.order,
  );
}

function kanaLessons(script: Script): Block[] {
  const section = script === 'hiragana' ? 'Hiragana' : 'Katakana';
  const id = (slug: string) => `${script[0]}-${slug}`;
  // les familles yōon sont indexées par leur base dans le script courant (き / キ)
  const yoon = (bases: string[]) =>
    bases.map((b) => `${script === 'katakana' ? toKatakana(b) : b}-yoon`);
  const defs: [string, string, string[]][] = [
    [id('voyelles'), 'Voyelles', ['voyelles']],
    [id('ks'), 'Lignes K et S', ['k', 's']],
    [id('tn'), 'Lignes T et N', ['t', 'n']],
    [id('hm'), 'Lignes H et M', ['h', 'm']],
    [id('yrwn'), `Lignes Y, R, W et ${script === 'hiragana' ? 'ん' : 'ン'}`, ['y', 'r', 'w', 'nn']],
    [id('gz'), 'Dakuten G et Z', ['g', 'z']],
    [id('db'), 'Dakuten D et B', ['d', 'b']],
    [id('p-special'), 'Ligne P et signes spéciaux', ['p', 'special']],
    [id('yoon1'), 'Yōon き・し・ち・に', yoon(['き', 'し', 'ち', 'に'])],
    [id('yoon2'), 'Yōon ひ・み・り', yoon(['ひ', 'み', 'り'])],
    [id('yoon3'), 'Yōon dakuten ぎ・じ・び・ぴ', yoon(['ぎ', 'じ', 'び', 'ぴ'])],
  ];
  if (script === 'katakana') {
    defs.push([id('etendu'), 'Combinaisons étendues (emprunts)', ['etendu']]);
  }
  return defs.map(([blockId, title, families]) => ({
    id: blockId,
    title,
    section,
    kind: 'lecon' as const,
    cards: byFamilies(script, families),
  }));
}

function kanaDrill(script: Script): Block {
  return {
    id: `${script[0]}-pieges`,
    title: script === 'hiragana' ? 'Pièges visuels hiragana' : 'Pièges visuels katakana',
    section: script === 'hiragana' ? 'Hiragana' : 'Katakana',
    kind: 'exercice',
    cards: confusions(script),
  };
}

const byId = new Map(ALL_CARDS.map((c) => [c.id, c]));

/** Les politesses basiques zappées par le programme, rejouables librement. */
function rappelsBlock(): Block {
  return {
    id: 'rappels-connues',
    title: 'Formules déjà connues',
    section: 'Rappels',
    kind: 'exercice',
    cards: HORS_PARCOURS_IDS.map((id) => byId.get(id)).filter((c): c is Card => !!c),
  };
}

export const BLOCKS: readonly Block[] = [
  ...kanaLessons('hiragana'),
  kanaDrill('hiragana'),
  ...kanaLessons('katakana'),
  kanaDrill('katakana'),
  rappelsBlock(),
];

export const SECTIONS: readonly Section[] = ['Hiragana', 'Katakana', 'Rappels'];
