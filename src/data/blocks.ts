import { KANA_CARDS, toKatakana } from './kana';
import { NIVEAU3_GROUPS } from './niveau3';
import { NIVEAU4_GROUPS } from './niveau4';
import { PATTERN_GROUPS } from './patterns';
import { PHRASE_GROUPS, type PhraseGroup } from './phrases';
import type { Card, KanaCard, Script } from './types';
import { VERB_GROUPS } from './verbs';
import { VOCAB_GROUPS } from './vocab';

// Le parcours : des blocs thématiques d'environ 5 minutes (5 à 12 cartes),
// organisés en niveaux qui montent — un vrai programme, à parcourir librement.
// Leçon : introduit les cartes puis les interroge — « faite » quand toutes
// ses cartes ont été vues. Exercice : drill rejouable à volonté.
export type Section =
  | 'Niveau 1 — Survie'
  | 'Niveau 2 — Sur place'
  | 'Niveau 3 — Construire'
  | 'Niveau 4 — S’exprimer'
  | 'Vocabulaire'
  | 'Hiragana'
  | 'Katakana';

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

const ALL_GROUPS: PhraseGroup[] = [
  ...PHRASE_GROUPS,
  ...VERB_GROUPS,
  ...PATTERN_GROUPS,
  ...NIVEAU3_GROUPS,
  ...NIVEAU4_GROUPS,
  ...VOCAB_GROUPS,
];

/** Compose une section de niveau à partir d'ids de groupes, dans cet ordre. */
function niveau(section: Section, ids: string[]): Block[] {
  return ids.map((id) => {
    const group = ALL_GROUPS.find((g) => g.id === id);
    if (!group) throw new Error(`groupe introuvable : ${id}`);
    return { id: group.id, title: group.title, section, kind: 'lecon' as const, cards: group.cards };
  });
}

export const BLOCKS: readonly Block[] = [
  ...niveau('Niveau 1 — Survie', ['politesse-1', 'politesse-2', 'survie', 'verbes-1', 'motifs-1']),
  ...niveau('Niveau 2 — Sur place', [
    'restaurant-1',
    'restaurant-2',
    'konbini',
    'train',
    'hotel',
    'boutique',
    'chemin',
    'urgences',
    'smalltalk',
    'verbes-2',
    'motifs-2',
  ]),
  ...niveau('Niveau 3 — Construire', [
    'nombres-1',
    'nombres-2',
    'temps',
    'adjectifs',
    'questions',
    'particules',
  ]),
  ...niveau('Niveau 4 — S’exprimer', ['avis', 'projets', 'liaisons', 'politesse-sup']),
  ...niveau('Vocabulaire', [
    'vocab-manger',
    'vocab-plats',
    'vocab-ville',
    'vocab-transport',
    'vocab-objets',
    'vocab-reperes',
    'vocab-gens',
    'vocab-meteo',
  ]),
  ...kanaLessons('hiragana'),
  kanaDrill('hiragana'),
  ...kanaLessons('katakana'),
  kanaDrill('katakana'),
];

export const SECTIONS: readonly Section[] = [
  'Niveau 1 — Survie',
  'Niveau 2 — Sur place',
  'Niveau 3 — Construire',
  'Niveau 4 — S’exprimer',
  'Vocabulaire',
  'Hiragana',
  'Katakana',
];
