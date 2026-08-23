import { KANA_CARDS } from './kana';
import { LESSON_CARDS } from './lecons';
import { NIVEAU3_CARDS } from './niveau3';
import { NIVEAU4_CARDS } from './niveau4';
import { PATTERN_CARDS } from './patterns';
import { PHRASE_CARDS } from './phrases';
import type { Card } from './types';
import { VERB_CARDS } from './verbs';
import { VOCAB_CARDS } from './vocab';

/** Tout le contenu compilé dans le bundle, tous decks confondus. */
export const ALL_CARDS: readonly Card[] = [
  ...KANA_CARDS,
  ...PHRASE_CARDS,
  ...VERB_CARDS,
  ...PATTERN_CARDS,
  ...NIVEAU3_CARDS,
  ...NIVEAU4_CARDS,
  ...VOCAB_CARDS,
  ...LESSON_CARDS,
];
