import rawJson from './generated/lessons.json';
import type {
  CardSkill,
  Lesson,
  LessonExample,
  LessonStep,
  PhraseCard,
} from './types';

// Le programme en leçons progressives, conçu par le pédagogue
// (.claude/agents/pedagogue-japonais.md) et importé via
// scripts/import-lessons.mjs dans generated/lessons.json.

interface RawStep {
  kind: 'expose' | 'cards';
  title?: string;
  body?: string[];
  examples?: LessonExample[];
  cardIds?: string[];
}

interface RawCard {
  kanji: string;
  kana: string;
  romaji: string;
  french: string;
  note?: string;
  skill?: CardSkill;
}

interface RawLesson {
  id: string;
  numero: number;
  title: string;
  fil: string;
  steps: RawStep[];
  newCards?: RawCard[];
}

interface RawProgram {
  lessons: RawLesson[];
  horsParcours: string[];
}

const raw = rawJson as unknown as RawProgram;

let order = 7000;

/** Cartes créées spécifiquement pour les leçons (en plus des decks). */
export const LESSON_CARDS: readonly PhraseCard[] = raw.lessons.flatMap((l) =>
  (l.newCards ?? []).map(
    (c): PhraseCard => ({
      id: `lecon:${c.kana}`,
      deckId: 'lecon',
      kind: 'phrase',
      skill: c.skill ?? 'production',
      order: order++,
      kanji: c.kanji,
      kana: c.kana,
      romaji: c.romaji,
      french: c.french,
      scene: l.title,
      note: c.note,
    }),
  ),
);

export const LESSONS: readonly Lesson[] = raw.lessons.map(
  (l): Lesson => ({
    id: l.id,
    numero: l.numero,
    title: l.title,
    fil: l.fil,
    steps: l.steps.map(
      (s): LessonStep =>
        s.kind === 'expose'
          ? { kind: 'expose', title: s.title ?? '', body: s.body ?? [], examples: s.examples }
          : { kind: 'cards', cardIds: s.cardIds ?? [] },
    ),
  }),
);

/** Cartes volontairement hors parcours (politesses basiques déjà connues). */
export const HORS_PARCOURS_IDS: readonly string[] = raw.horsParcours;
