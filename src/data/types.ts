// Modèle de données. Principe central du brief : les révisions sont
// journalisées en événements immuables ; l'état de planification se
// recalcule à partir du journal (voir src/engine/scheduler.ts).

/** Note de révision : 1 À revoir · 2 Difficile · 3 Correct · 4 Facile (aligné sur FSRS). */
export type Grade = 1 | 2 | 3 | 4;

export const GRADE_LABELS: Record<Grade, string> = {
  1: 'À revoir',
  2: 'Difficile',
  3: 'Correct',
  4: 'Facile',
};

export type StudyMode = 'qcm-kana-romaji' | 'qcm-romaji-kana' | 'qcm-jp-fr' | 'qcm-fr-jp';

export type Script = 'hiragana' | 'katakana';

export type KanaVariant = 'base' | 'dakuten' | 'handakuten' | 'yoon' | 'special' | 'etendu';

/** production : je dois savoir la sortir · recognition : je dois seulement la comprendre. */
export type CardSkill = 'recognition' | 'production';

export type DeckId = 'kana' | 'phrases' | 'verbes' | 'motifs' | 'vocab' | 'lecon';

interface CardBase {
  id: string;
  deckId: DeckId;
  skill: CardSkill;
  /** Ordre d'introduction dans le deck (progression pédagogique). */
  order: number;
}

export interface KanaCard extends CardBase {
  kind: 'kana';
  glyph: string;
  /** Romaji Hepburn ; pour っ et ー, description courte à la place. */
  romaji: string;
  /** Libellé affiché dans le QCM si différent du romaji (ex. « ji (di) » pour ぢ). */
  label?: string;
  script: Script;
  /** Famille de sons : 'voyelles', 'k', 's'… sert au regroupement et aux distracteurs. */
  family: string;
  variant: KanaVariant;
  /** Identifiant d'un groupe de glyphes visuellement proches (pièges classiques). */
  confusionGroup?: string;
  /** Note d'usage en français, affichée après la réponse. */
  note?: string;
}

export interface PhraseCard extends CardBase {
  kind: 'phrase';
  /**
   * Écriture naturelle (kanji + kana). La police embarquée est sous-ensemblée
   * sur les kanji réellement utilisés — `npm run assets` après tout ajout.
   */
  kanji: string;
  /** Lecture intégrale en kana, affichée sous l'écriture naturelle. */
  kana: string;
  /** Hepburn avec macrons (ō, ū…). */
  romaji: string;
  french: string;
  /** Scène ou thème, en français — affiché dans la séance. */
  scene: string;
  /** Note d'usage : registre, à qui on le dit, pièges. */
  note?: string;
}

export type Card = KanaCard | PhraseCard;

export interface Deck {
  id: DeckId;
  name: string;
  order: number;
}

export interface ReviewEvent {
  id?: number; // auto-incrément Dexie
  cardId: string;
  timestamp: number; // ms epoch
  grade: Grade;
  responseTimeMs: number;
  mode: StudyMode;
}

export interface SettingsRecord {
  id: 'app';
  /** Date de départ au Japon, ISO yyyy-mm-dd (compte à rebours + fin de programme). */
  departureDate: string;
  /** Date du premier lancement, ISO yyyy-mm-dd (début du programme 12 semaines). */
  startDate: string;
  /** Plafond quotidien de nouvelles cartes. */
  newCardsPerDay: number;
  /** Timestamp du dernier export JSON (null tant qu'aucun) — utilisé à l'étape 3. */
  lastExportAt: number | null;
}

export interface DaySessionRecord {
  date: string; // yyyy-mm-dd local
  secondsSpent: number;
  reviewsDone: number;
  newSeen: number;
}

// ---- Leçons : le programme progressif ----

export interface LessonExample {
  jp: string; // écriture naturelle (kanji)
  kana: string;
  romaji: string;
  fr: string;
}

/** Écran d'explication dans une leçon : le cours lui-même. */
export interface ExposeStep {
  kind: 'expose';
  title: string;
  body: string[]; // paragraphes courts, en français
  examples?: LessonExample[];
}

/** Série de cartes (existantes, référencées par id) travaillées en QCM. */
export interface CardsStep {
  kind: 'cards';
  cardIds: string[];
}

export type LessonStep = ExposeStep | CardsStep;

export interface Lesson {
  id: string;
  numero: number;
  title: string;
  /** Le fil conducteur, en une phrase : ce que la leçon apprend à FAIRE. */
  fil: string;
  steps: LessonStep[];
}
