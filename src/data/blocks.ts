import { KANA_CARDS } from './kana';
import { PATTERN_GROUPS } from './patterns';
import { PHRASE_GROUPS, type PhraseGroup } from './phrases';
import type { Card, KanaCard, Script } from './types';
import { VERB_GROUPS } from './verbs';

// Le parcours : des blocs thématiques d'environ 5 minutes (5 à 12 cartes).
// Leçon : introduit les cartes puis les interroge — « faite » quand toutes
// ses cartes ont été vues. Exercice : drill rejouable à volonté.
export type Section = 'Phrases' | 'Verbes & motifs' | 'Hiragana' | 'Katakana';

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
  const yoon = (bases: string[]) => bases.map((b) => `${b}-yoon`);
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

function groupBlocks(groups: PhraseGroup[], section: Section): Block[] {
  return groups.map((g) => ({
    id: g.id,
    title: g.title,
    section,
    kind: 'lecon' as const,
    cards: g.cards,
  }));
}

export const BLOCKS: readonly Block[] = [
  ...groupBlocks(PHRASE_GROUPS, 'Phrases'),
  ...groupBlocks(VERB_GROUPS, 'Verbes & motifs'),
  ...groupBlocks(PATTERN_GROUPS, 'Verbes & motifs'),
  ...kanaLessons('hiragana'),
  kanaDrill('hiragana'),
  ...kanaLessons('katakana'),
  kanaDrill('katakana'),
];

export const SECTIONS: readonly Section[] = ['Phrases', 'Verbes & motifs', 'Hiragana', 'Katakana'];
