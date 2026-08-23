import type { AppData } from '../App';
import { ALL_CARDS } from '../data/cards';
import type { Card, Lesson } from '../data/types';
import type { PlanItem, SessionPlan } from '../ui/Session';
import type { CardSchedule } from '../engine/scheduler';
import { dateKey } from './dates';
import { hashString, mulberry32, shuffled } from './rng';

const byId = new Map(ALL_CARDS.map((c) => [c.id, c]));

export function cardById(id: string): Card {
  const card = byId.get(id);
  if (!card) throw new Error(`carte introuvable : ${id}`);
  return card;
}

export function lessonCardIds(lesson: Lesson): string[] {
  return lesson.steps.flatMap((s) => (s.kind === 'cards' ? s.cardIds : []));
}

export function lessonSeenCount(
  lesson: Lesson,
  schedules: ReadonlyMap<string, CardSchedule>,
): number {
  return lessonCardIds(lesson).filter((id) => schedules.has(id)).length;
}

/** Taille du quiz de révision de la leçon précédente, en ouverture. */
const REVISION_COUNT = 5;

/**
 * Construit la séance d'une leçon : quiz de révision de la leçon précédente
 * (tirage stable pour la journée), puis exposés et cartes dans l'ordre voulu
 * par le programme.
 */
export function lessonSessionPlan(
  lesson: Lesson,
  prev: Lesson | null,
  data: AppData,
): SessionPlan {
  const items: PlanItem[] = [];
  if (prev) {
    const seen = lessonCardIds(prev)
      .map(cardById)
      .filter((c) => data.schedules.has(c.id));
    const rand = mulberry32(hashString(`${lesson.id}:${dateKey(new Date())}`));
    for (const card of shuffled(seen, rand).slice(0, REVISION_COUNT)) {
      items.push({ kind: 'card', card, intro: false, isNew: false, tag: `Révision L${prev.numero}` });
    }
  }
  for (const step of lesson.steps) {
    if (step.kind === 'expose') {
      items.push({ kind: 'expose', step });
    } else {
      for (const id of step.cardIds) {
        const card = cardById(id);
        const isNew = !data.schedules.has(id);
        items.push({ kind: 'card', card, intro: isNew, isNew });
      }
    }
  }
  return { title: `Leçon ${lesson.numero} — ${lesson.title}`, items };
}
