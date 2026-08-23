import { kanaLabel } from '../data/kana';
import type { Card, KanaCard, PhraseCard, StudyMode } from '../data/types';
import { hashString, mulberry32, shuffled } from '../lib/rng';

export interface QcmChoice {
  cardId: string;
  text: string;
  /** Sous-texte (romaji) affiché sous un choix en japonais. */
  sub?: string;
  correct: boolean;
}

export interface Qcm {
  mode: StudyMode;
  prompt: string;
  /** Sous-texte du prompt (romaji d'une phrase japonaise). */
  promptSub?: string;
  choices: QcmChoice[];
}

type Tier<T> = (c: T) => boolean;

/** 3 distracteurs par priorité décroissante ; toujours des textes uniques. */
function pickDistractors<T extends Card>(
  card: T,
  pool: readonly T[],
  tiers: Tier<T>[],
  textOf: (c: T) => string,
  rand: () => number,
): T[] {
  const chosen: T[] = [];
  const usedTexts = new Set([textOf(card)]);
  for (const matches of [...tiers, () => true]) {
    if (chosen.length >= 3) break;
    const candidates = shuffled(
      pool.filter((c) => c.id !== card.id && !usedTexts.has(textOf(c)) && matches(c)),
      rand,
    );
    for (const c of candidates) {
      if (chosen.length >= 3) break;
      if (usedTexts.has(textOf(c))) continue;
      chosen.push(c);
      usedTexts.add(textOf(c));
    }
  }
  return chosen;
}

function kanaQcm(card: KanaCard, pool: KanaCard[], rand: () => number, forcedMode?: StudyMode): Qcm {
  const mode: StudyMode =
    forcedMode ?? (rand() < 0.5 ? 'qcm-kana-romaji' : 'qcm-romaji-kana');
  const textOf = (c: KanaCard) => (mode === 'qcm-kana-romaji' ? kanaLabel(c) : c.glyph);
  // pièges visuels d'abord, puis même famille de sons, même variante, même script
  const distractors = pickDistractors(
    card,
    pool,
    [
      (c) => card.confusionGroup !== undefined && c.confusionGroup === card.confusionGroup,
      (c) => c.script === card.script && c.family === card.family,
      (c) => c.script === card.script && c.variant === card.variant,
      (c) => c.script === card.script,
    ],
    textOf,
    rand,
  );
  return {
    mode,
    prompt: mode === 'qcm-kana-romaji' ? card.glyph : kanaLabel(card),
    choices: shuffled(
      [
        { cardId: card.id, text: textOf(card), correct: true },
        ...distractors.map((c) => ({ cardId: c.id, text: textOf(c), correct: false })),
      ],
      rand,
    ),
  };
}

/** Sous-texte d'un choix japonais : la lecture kana, ou le romaji si identiques. */
function phraseSub(c: PhraseCard): string {
  return c.kanji !== c.kana ? c.kana : c.romaji;
}

function phraseQcm(
  card: PhraseCard,
  pool: PhraseCard[],
  rand: () => number,
  forcedMode?: StudyMode,
): Qcm {
  const mode: StudyMode = forcedMode ?? (rand() < 0.5 ? 'qcm-jp-fr' : 'qcm-fr-jp');
  const textOf = (c: PhraseCard) => (mode === 'qcm-jp-fr' ? c.french : c.kanji);
  // même scène d'abord, puis même deck
  const distractors = pickDistractors(
    card,
    pool,
    [(c) => c.scene === card.scene, (c) => c.deckId === card.deckId],
    textOf,
    rand,
  );
  const toChoice = (c: PhraseCard, correct: boolean): QcmChoice =>
    mode === 'qcm-jp-fr'
      ? { cardId: c.id, text: c.french, correct }
      : { cardId: c.id, text: c.kanji, sub: phraseSub(c), correct };
  return {
    mode,
    prompt: mode === 'qcm-jp-fr' ? card.kanji : card.french,
    promptSub: mode === 'qcm-jp-fr' ? card.romaji : undefined,
    choices: shuffled([toChoice(card, true), ...distractors.map((c) => toChoice(c, false))], rand),
  };
}

/**
 * Construit le QCM d'une présentation. La graine (cardId + nombre de
 * révisions) rend le tirage stable pour une même présentation et alterne
 * la direction de l'interrogation d'une fois à l'autre.
 */
export function buildQcm(
  card: Card,
  pool: readonly Card[],
  seed: string,
  forcedMode?: StudyMode,
): Qcm {
  const rand = mulberry32(hashString(seed));
  if (card.kind === 'kana') {
    return kanaQcm(card, pool.filter((c): c is KanaCard => c.kind === 'kana'), rand, forcedMode);
  }
  return phraseQcm(card, pool.filter((c): c is PhraseCard => c.kind === 'phrase'), rand, forcedMode);
}
