import type { AppData } from '../App';
import { BLOCKS, SECTIONS, type Block } from '../data/blocks';
import { ALL_CARDS } from '../data/cards';
import { LESSONS } from '../data/lecons';
import type { Card, Lesson } from '../data/types';
import { dueCards } from '../engine/queue';
import { lessonCardIds, lessonSeenCount, lessonSessionPlan } from '../lib/lessonPlan';
import type { SessionPlan } from './Session';

/** Taille d'un bloc de révisions : ~5 minutes, rejouable tant qu'il reste des dues. */
const REVIEW_CHUNK = 20;

function blockPlan(block: Block, data: AppData): SessionPlan {
  return {
    title: block.title,
    items: block.cards.map((card) => {
      const isNew = !data.schedules.has(card.id);
      return { kind: 'card', card, isNew, intro: isNew && block.kind === 'lecon' };
    }),
  };
}

function reviewPlan(due: Card[]): SessionPlan {
  return {
    title: 'Révisions',
    items: due
      .slice(0, REVIEW_CHUNK)
      .map((card) => ({ kind: 'card', card, isNew: false, intro: false })),
  };
}

function StateBadge({ seen, total, replayable }: { seen: number; total: number; replayable?: boolean }) {
  const done = seen >= total;
  let state: string;
  if (replayable) state = '↻';
  else if (done) state = '✓';
  else if (seen > 0) state = `${seen}/${total}`;
  else state = '›';
  return (
    <span className={`block-state ${done && !replayable ? 'block-state-done' : ''}`}>{state}</span>
  );
}

function LessonRow({
  lesson,
  prev,
  data,
  onStart,
}: {
  lesson: Lesson;
  prev: Lesson | null;
  data: AppData;
  onStart: (plan: SessionPlan) => void;
}) {
  const total = lessonCardIds(lesson).length;
  const seen = lessonSeenCount(lesson, data.schedules);
  return (
    <button className="block-row" onClick={() => onStart(lessonSessionPlan(lesson, prev, data))}>
      <span className="block-main">
        <span className="block-title">
          {lesson.numero}. {lesson.title}
        </span>
        <span className="block-sub">{lesson.fil}</span>
      </span>
      <StateBadge seen={seen} total={total} />
    </button>
  );
}

function BlockRow({
  block,
  data,
  onStart,
}: {
  block: Block;
  data: AppData;
  onStart: (plan: SessionPlan) => void;
}) {
  const seen = block.cards.filter((c) => data.schedules.has(c.id)).length;
  const total = block.cards.length;
  return (
    <button className="block-row" onClick={() => onStart(blockPlan(block, data))}>
      <span className="block-main">
        <span className="block-title">{block.title}</span>
        <span className="block-sub">
          {block.kind === 'exercice'
            ? `exercice · ${total} cartes · à volonté`
            : `${total} cartes · ~5 min`}
        </span>
      </span>
      <StateBadge seen={seen} total={total} replayable={block.kind === 'exercice'} />
    </button>
  );
}

export function Home({
  data,
  onStart,
  onKana,
  onSettings,
}: {
  data: AppData;
  onStart: (plan: SessionPlan) => void;
  onKana: () => void;
  onSettings: () => void;
}) {
  const due = dueCards(ALL_CARDS, data.schedules, new Date());

  let learned = 0;
  let suspended = 0;
  for (const s of data.schedules.values()) {
    if (s.suspended) suspended++;
    else if (s.state === 'review') learned++;
  }

  return (
    <div className="screen">
      <header className="home-header">
        <span className="jp logo">ことば</span>
        <button className="link" onClick={onSettings}>
          Réglages
        </button>
      </header>

      <p className="home-tally">
        {learned} / {ALL_CARDS.length} cartes acquises
        {suspended > 0 && (
          <span className="home-tally-leech">
            {' '}
            · {suspended} suspendue{suspended > 1 ? 's' : ''}
          </span>
        )}
      </p>

      {due.length > 0 && (
        <button className="review-row" onClick={() => onStart(reviewPlan(due))}>
          <span className="block-main">
            <span className="block-title">Révisions</span>
            <span className="block-sub">
              {due.length} carte{due.length > 1 ? 's' : ''} à entretenir ·{' '}
              {due.length > REVIEW_CHUNK ? `par blocs de ${REVIEW_CHUNK}` : '~5 min'}
            </span>
          </span>
          <span className="block-state block-state-due">{Math.min(due.length, REVIEW_CHUNK)}</span>
        </button>
      )}

      <div className="block-list">
        {LESSONS.length > 0 && (
          <section>
            <h2 className="family-title">Leçons</h2>
            {LESSONS.map((lesson, i) => (
              <LessonRow
                key={lesson.id}
                lesson={lesson}
                prev={i > 0 ? LESSONS[i - 1] : null}
                data={data}
                onStart={onStart}
              />
            ))}
          </section>
        )}
        {SECTIONS.map((section) => {
          const blocks = BLOCKS.filter((b) => b.section === section);
          if (blocks.length === 0) return null;
          return (
            <section key={section}>
              <h2 className="family-title">{section}</h2>
              {blocks.map((block) => (
                <BlockRow key={block.id} block={block} data={data} onStart={onStart} />
              ))}
            </section>
          );
        })}
      </div>

      <nav className="home-links">
        <button className="link" onClick={onKana}>
          Kana — consultation et tracés
        </button>
      </nav>
    </div>
  );
}
