import { KANA_CARDS } from './kana';
import { PATTERN_CARDS } from './patterns';
import { PHRASE_CARDS } from './phrases';
import type { Card } from './types';
import { VERB_CARDS } from './verbs';

/** Tout le contenu compilé dans le bundle, tous decks confondus. */
export const ALL_CARDS: readonly Card[] = [
  ...KANA_CARDS,
  ...PHRASE_CARDS,
  ...VERB_CARDS,
  ...PATTERN_CARDS,
];
