import { useEffect, useMemo, useRef, useState } from 'react';
import type { AppData } from '../App';
import { ALL_CARDS } from '../data/cards';
import { db } from '../data/db';
import { familyLabel, kanaLabel } from '../data/kana';
import type { Card, Grade, ReviewEvent } from '../data/types';
import { buildQcm, type Qcm } from '../engine/qcm';
import { replayCard } from '../engine/scheduler';
import { dateKey } from '../lib/dates';

export interface PlanItem {
  card: Card;
  /** Jamais vue : fiche de découverte avant le QCM. */
  intro: boolean;
  isNew: boolean;
}

/** Un bloc prêt à jouer : titre + cartes dans l'ordre. */
export interface SessionPlan {
  title: string;
  items: PlanItem[];
}

export interface SessionSummary {
  title: string;
  answered: number;
  correct: number;
  newSeen: number;
  seconds: number;
  leeches: string[]; // glyphes/kana suspendus pendant le bloc
}

/** Une carte redevenant due dans ce délai est réinsérée dans le bloc en cours. */
const LOOKAHEAD_MS = 20 * 60_000;
const SOON_MS = 5 * 60_000;
/**
 * Réinsertions maximum d'une même carte dans un bloc : borne la longueur du
 * bloc même si une carte résiste — elle reviendra par le bloc Révisions.
 */
const MAX_REQUEUES = 4;

function cardTheme(card: Card): string {
  return card.kind === 'kana' ? familyLabel(card.family) : card.scene;
}

function cardShortName(card: Card): string {
  return card.kind === 'kana' ? card.glyph : card.kana;
}

export function Session({
  data,
  plan,
  onEnd,
  onQuit,
}: {
  data: AppData;
  plan: SessionPlan;
  onEnd: (summary: SessionSummary) => void;
  onQuit: () => void;
}) {
  const [items, setItems] = useState<PlanItem[]>(plan.items);
  const [idx, setIdx] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [answer, setAnswer] = useState<{ choiceIndex: number; correct: boolean; at: number } | null>(
    null,
  );
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [leechNotice, setLeechNotice] = useState<string | null>(null);

  const stats = useRef({ answered: 0, correct: 0, newSeen: 0, leeches: [] as string[] });
  const shownAt = useRef(0);
  const eventsByCard = useRef<Map<string, ReviewEvent[]>>(new Map());
  const requeues = useRef<Map<string, number>>(new Map());
  const finished = idx >= items.length;

  // Journal local par carte (pour rejouer l'état après chaque note).
  useEffect(() => {
    const map = new Map<string, ReviewEvent[]>();
    for (const e of data.events) {
      const list = map.get(e.cardId);
      if (list) list.push(e);
      else map.set(e.cardId, [e]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.timestamp - b.timestamp || (a.id ?? 0) - (b.id ?? 0));
    }
    eventsByCard.current = map;
    // data.events est figé au montage : les événements suivants sont ajoutés
    // localement au fur et à mesure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Chronomètre du bloc ; se met en pause quand l'écran est masqué.
  useEffect(() => {
    if (paused || finished) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [paused, finished]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const item = finished ? null : items[idx];

  const qcm: Qcm | null = useMemo(() => {
    if (!item) return null;
    const seen = eventsByCard.current.get(item.card.id)?.length ?? 0;
    return buildQcm(item.card, ALL_CARDS, `${item.card.id}:${seen}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.card.id, idx]);

  // Point de départ du temps de réponse : à l'affichage du QCM.
  useEffect(() => {
    if (item && !(item.intro && showIntro)) shownAt.current = Date.now();
  }, [idx, item, showIntro]);

  async function persistDaySession() {
    const s = stats.current;
    const key = dateKey(new Date());
    const existing = await db.daySessions.get(key);
    await db.daySessions.put({
      date: key,
      secondsSpent: (existing?.secondsSpent ?? 0) + elapsed,
      reviewsDone: (existing?.reviewsDone ?? 0) + (s.answered - s.newSeen),
      newSeen: (existing?.newSeen ?? 0) + s.newSeen,
    });
  }

  // Pas d'auto-évaluation : juste → Correct, faux → À revoir, un tap.
  async function continueAfterAnswer() {
    if (!item || !qcm || !answer) return;
    const grade: Grade = answer.correct ? 3 : 1;
    const list = eventsByCard.current.get(item.card.id) ?? [];
    const firstEver = list.length === 0;
    const event: ReviewEvent = {
      cardId: item.card.id,
      timestamp: Date.now(),
      grade,
      responseTimeMs: Math.max(0, answer.at - shownAt.current),
      mode: qcm.mode,
    };
    await db.events.add(event);
    list.push(event);
    eventsByCard.current.set(item.card.id, list);

    stats.current.answered++;
    if (answer.correct) stats.current.correct++;
    if (firstEver) stats.current.newSeen++;

    // Rejoue la carte : leech à signaler ? bientôt due → réinsertion ?
    const sched = replayCard(item.card.id, list);
    setLeechNotice(null);
    const shortName = cardShortName(item.card);
    if (sched.suspended && !stats.current.leeches.includes(shortName)) {
      stats.current.leeches.push(shortName);
      setLeechNotice(shortName);
    } else if (
      sched.due <= Date.now() + LOOKAHEAD_MS &&
      (requeues.current.get(item.card.id) ?? 0) < MAX_REQUEUES
    ) {
      requeues.current.set(item.card.id, (requeues.current.get(item.card.id) ?? 0) + 1);
      const offset = sched.due <= Date.now() + SOON_MS ? 3 : 8;
      setItems((prev) => {
        const next = [...prev];
        const at = Math.min(idx + 1 + offset, next.length);
        next.splice(at, 0, { card: item.card, intro: false, isNew: false });
        return next;
      });
    }

    setAnswer(null);
    setShowIntro(true);
    setIdx((i) => i + 1);
  }

  // Fin de bloc : persiste la session du jour puis remonte le résumé.
  useEffect(() => {
    if (!finished) return;
    const s = stats.current;
    void persistDaySession().then(() =>
      onEnd({ title: plan.title, ...s, seconds: elapsed, leeches: [...s.leeches] }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  async function quit() {
    if (window.confirm('Quitter le bloc ? La progression déjà notée est conservée.')) {
      await persistDaySession();
      onQuit();
    }
  }

  if (!item || !qcm) return null;

  const progress = Math.min(idx / items.length, 1);
  const card = item.card;
  const isPhrase = card.kind === 'phrase';

  return (
    <div className="screen session">
      <header className="session-header">
        <button className="icon-btn" onClick={quit} aria-label="Quitter le bloc">
          ✕
        </button>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={items.length}
          aria-valuenow={idx}
          aria-label={`Progression du bloc ${plan.title}`}
        >
          <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <button className="icon-btn" onClick={() => setPaused(true)} aria-label="Mettre en pause">
          ⏸
        </button>
      </header>

      <div className="session-meta">
        <span className={`tag ${item.isNew ? 'tag-new' : ''}`}>
          {item.isNew ? 'Nouveau' : 'Révision'}
        </span>
        <span className="tag-family">
          {cardTheme(card) === plan.title ? plan.title : `${plan.title} · ${cardTheme(card)}`}
        </span>
        <span className="session-timer">
          {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
        </span>
      </div>

      {item.intro && showIntro ? (
        <>
          <div className="card-face">
            {card.kind === 'kana' ? (
              <>
                <div className="glyph-hero jp" lang="ja">
                  {card.glyph}
                </div>
                <div className="intro-romaji">{kanaLabel(card)}</div>
              </>
            ) : (
              <>
                <div className="phrase-hero jp" lang="ja">
                  {card.kana}
                </div>
                <div className="prompt-sub">{card.romaji}</div>
                <div className="intro-french">{card.french}</div>
              </>
            )}
            {card.note && <p className="card-note">{card.note}</p>}
          </div>
          <footer className="bottom-bar">
            <button className="btn btn-primary btn-big" onClick={() => setShowIntro(false)}>
              Compris — vérifier
            </button>
          </footer>
        </>
      ) : (
        <>
          <div className="card-face">
            {qcm.mode === 'qcm-kana-romaji' && (
              <div className="glyph-hero jp" lang="ja">
                {qcm.prompt}
              </div>
            )}
            {qcm.mode === 'qcm-romaji-kana' && <div className="romaji-hero">{qcm.prompt}</div>}
            {qcm.mode === 'qcm-jp-fr' && (
              <>
                <div className="phrase-hero jp" lang="ja">
                  {qcm.prompt}
                </div>
                {qcm.promptSub && <div className="prompt-sub">{qcm.promptSub}</div>}
              </>
            )}
            {qcm.mode === 'qcm-fr-jp' && <div className="fr-hero">{qcm.prompt}</div>}
            {answer && card.note && <p className="card-note">{card.note}</p>}
            {leechNotice && !answer && (
              <p className="leech-notice jp-inline">
                <span className="jp" lang="ja">
                  {leechNotice}
                </span>{' '}
                suspendue — ratée trop souvent. Elle ne reviendra plus automatiquement.
              </p>
            )}
          </div>

          <div
            className={`choices ${qcm.mode === 'qcm-romaji-kana' ? 'choices-jp' : ''} ${
              isPhrase ? 'choices-list' : ''
            }`}
          >
            {qcm.choices.map((choice, i) => {
              let cls = 'choice';
              if (answer) {
                if (choice.correct) cls += ' choice-correct';
                else if (i === answer.choiceIndex) cls += ' choice-wrong';
                else cls += ' choice-faded';
              }
              const jpChoice = qcm.mode === 'qcm-romaji-kana' || qcm.mode === 'qcm-fr-jp';
              return (
                <button
                  key={choice.cardId}
                  className={cls}
                  disabled={answer !== null}
                  onClick={() =>
                    setAnswer({ choiceIndex: i, correct: choice.correct, at: Date.now() })
                  }
                >
                  <span className={jpChoice ? 'jp choice-main' : 'choice-main'} lang={jpChoice ? 'ja' : undefined}>
                    {choice.text}
                  </span>
                  {choice.sub && <span className="choice-sub">{choice.sub}</span>}
                </button>
              );
            })}
          </div>

          <footer className="bottom-bar">
            {answer === null ? (
              <div className="hint-line">Choisis la bonne réponse</div>
            ) : (
              <button
                className={`btn btn-big ${answer.correct ? 'btn-ok' : 'btn-primary'}`}
                onClick={() => void continueAfterAnswer()}
              >
                {answer.correct ? 'Juste — continuer' : 'À revoir — continuer'}
              </button>
            )}
          </footer>
        </>
      )}

      {paused && (
        <div className="overlay" role="dialog" aria-label="Pause">
          <div className="overlay-panel">
            <p className="overlay-title">Pause</p>
            <p className="overlay-sub">
              {Math.floor(elapsed / 60)} min {elapsed % 60} s — le chrono est arrêté.
            </p>
            <button className="btn btn-primary btn-big" onClick={() => setPaused(false)}>
              Reprendre
            </button>
            <button className="link" onClick={quit}>
              Quitter le bloc
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
