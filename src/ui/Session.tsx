import { useEffect, useMemo, useRef, useState } from 'react';
import type { AppData } from '../App';
import { ALL_CARDS } from '../data/cards';
import { db } from '../data/db';
import { familyLabel, kanaLabel } from '../data/kana';
import type { Card, ExposeStep, Grade, ReviewEvent } from '../data/types';
import { buildQcm, type Qcm } from '../engine/qcm';
import { replayCard } from '../engine/scheduler';
import { dateKey } from '../lib/dates';

export type PlanItem =
  | {
      kind: 'card';
      card: Card;
      /** Jamais vue : fiche de découverte avant le QCM. */
      intro: boolean;
      isNew: boolean;
      /** Étiquette de contexte (ex. « Révision de la leçon 3 »). */
      tag?: string;
    }
  | { kind: 'expose'; step: ExposeStep };

/** Un bloc prêt à jouer : titre + éléments dans l'ordre. */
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
  leeches: string[]; // cartes devenues leeches pendant le bloc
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
  return card.kind === 'kana' ? card.glyph : card.kanji;
}

function buildEventsMap(events: readonly ReviewEvent[]): Map<string, ReviewEvent[]> {
  const map = new Map<string, ReviewEvent[]>();
  for (const e of events) {
    const list = map.get(e.cardId);
    if (list) list.push(e);
    else map.set(e.cardId, [e]);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.timestamp - b.timestamp || (a.id ?? 0) - (b.id ?? 0));
  }
  return map;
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
  // Journal local par carte, construit de façon SYNCHRONE au montage : le
  // premier QCM doit connaître l'historique réel (graine, alternance de sens).
  // data.events est figé au montage ; les événements suivants sont ajoutés ici.
  const [eventsByCard] = useState(() => buildEventsMap(data.events));
  const requeues = useRef<Map<string, number>>(new Map());
  const grading = useRef(false);
  const elapsedRef = useRef(0);
  /** Dernier état persisté dans daySessions — permet des écritures par deltas. */
  const persistedSnapshot = useRef({ seconds: 0, reviews: 0, news: 0 });
  const finished = idx >= items.length;

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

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
  const cardItem = item?.kind === 'card' ? item : null;

  const qcm: Qcm | null = useMemo(() => {
    if (!cardItem) return null;
    const seen = eventsByCard.get(cardItem.card.id)?.length ?? 0;
    return buildQcm(cardItem.card, ALL_CARDS, `${cardItem.card.id}:${seen}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardItem?.card.id, idx]);

  // Point de départ du temps de réponse : à l'affichage du QCM.
  useEffect(() => {
    if (cardItem && !(cardItem.intro && showIntro)) shownAt.current = Date.now();
  }, [idx, cardItem, showIntro]);

  // Écrit dans daySessions le delta depuis la dernière écriture : appelable
  // plusieurs fois (fin de bloc, quitter, démontage) sans double comptage.
  async function persistDaySession() {
    const s = stats.current;
    const now = {
      seconds: elapsedRef.current,
      reviews: s.answered - s.newSeen,
      news: s.newSeen,
    };
    const prev = persistedSnapshot.current;
    const delta = {
      seconds: now.seconds - prev.seconds,
      reviews: now.reviews - prev.reviews,
      news: now.news - prev.news,
    };
    if (delta.seconds <= 0 && delta.reviews <= 0 && delta.news <= 0) return;
    persistedSnapshot.current = now;
    const key = dateKey(new Date());
    const existing = await db.daySessions.get(key);
    await db.daySessions.put({
      date: key,
      secondsSpent: (existing?.secondsSpent ?? 0) + Math.max(0, delta.seconds),
      reviewsDone: (existing?.reviewsDone ?? 0) + Math.max(0, delta.reviews),
      newSeen: (existing?.newSeen ?? 0) + Math.max(0, delta.news),
    });
  }

  // Filet de sécurité : si le composant est démonté autrement (retour système),
  // le temps et les compteurs du bloc entamé sont quand même comptabilisés.
  useEffect(() => {
    return () => {
      void persistDaySession().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function advance() {
    setAnswer(null);
    setShowIntro(true);
    setIdx((i) => i + 1);
  }

  // Pas d'auto-évaluation : juste → Correct, faux → À revoir, un tap.
  async function continueAfterAnswer() {
    if (!cardItem || !qcm || !answer) return;
    // garde anti double-tap : l'écriture en base est asynchrone
    if (grading.current) return;
    grading.current = true;
    const grade: Grade = answer.correct ? 3 : 1;
    const list = eventsByCard.get(cardItem.card.id) ?? [];
    const firstEver = list.length === 0;
    const wasSuspended = !firstEver && replayCard(cardItem.card.id, list).suspended;
    const event: ReviewEvent = {
      cardId: cardItem.card.id,
      timestamp: Date.now(),
      grade,
      responseTimeMs: Math.max(0, answer.at - shownAt.current),
      mode: qcm.mode,
    };
    try {
      await db.events.add(event);
    } catch {
      // l'écriture a échoué : ne pas compter la réponse deux fois, continuer
    }
    list.push(event);
    eventsByCard.set(cardItem.card.id, list);

    stats.current.answered++;
    if (answer.correct) stats.current.correct++;
    if (firstEver) stats.current.newSeen++;

    // Rejoue la carte : leech NOUVELLE à signaler ? bientôt due → réinsertion ?
    const sched = replayCard(cardItem.card.id, list);
    setLeechNotice(null);
    const shortName = cardShortName(cardItem.card);
    if (sched.suspended && !wasSuspended && !stats.current.leeches.includes(shortName)) {
      stats.current.leeches.push(shortName);
      setLeechNotice(shortName);
    } else if (
      !sched.suspended &&
      sched.due <= Date.now() + LOOKAHEAD_MS &&
      (requeues.current.get(cardItem.card.id) ?? 0) < MAX_REQUEUES
    ) {
      requeues.current.set(cardItem.card.id, (requeues.current.get(cardItem.card.id) ?? 0) + 1);
      const offset = sched.due <= Date.now() + SOON_MS ? 3 : 8;
      setItems((prev) => {
        const next = [...prev];
        const at = Math.min(idx + 1 + offset, next.length);
        next.splice(at, 0, { kind: 'card', card: cardItem.card, intro: false, isNew: false });
        return next;
      });
    }

    advance();
    grading.current = false;
  }

  // Fin de bloc : persiste la session du jour puis remonte le résumé — même si
  // la persistance échoue (les événements unitaires sont déjà en base).
  useEffect(() => {
    if (!finished) return;
    const s = stats.current;
    void persistDaySession()
      .catch(() => {})
      .finally(() =>
        onEnd({ title: plan.title, ...s, seconds: elapsedRef.current, leeches: [...s.leeches] }),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  async function quit() {
    if (window.confirm('Quitter le bloc ? La progression déjà notée est conservée.')) {
      await persistDaySession().catch(() => {});
      onQuit();
    }
  }

  if (!item) return null;

  const progress = Math.min(idx / items.length, 1);

  const header = (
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
  );

  const pauseOverlay = paused && (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Pause">
      <div className="overlay-panel">
        <p className="overlay-title">Pause</p>
        <p className="overlay-sub">
          {Math.floor(elapsed / 60)} min {elapsed % 60} s — le chrono est arrêté.
        </p>
        <button autoFocus className="btn btn-primary btn-big" onClick={() => setPaused(false)}>
          Reprendre
        </button>
        <button className="link" onClick={quit}>
          Quitter le bloc
        </button>
      </div>
    </div>
  );

  // ---- Écran d'exposé : le cours lui-même ----
  if (item.kind === 'expose') {
    const step = item.step;
    return (
      <div className="screen session">
        {header}
        <div className="expose">
          <h2 className="expose-title">{step.title}</h2>
          {step.body.map((paragraph, i) => (
            <p key={i} className="expose-body">
              {paragraph}
            </p>
          ))}
          {step.examples && step.examples.length > 0 && (
            <div className="expose-examples">
              {step.examples.map((ex, i) => (
                <div key={i} className="expose-example">
                  <span className="jp expose-jp" lang="ja">
                    {ex.jp}
                  </span>
                  {ex.kana !== ex.jp && (
                    <span className="jp expose-kana" lang="ja">
                      {ex.kana}
                    </span>
                  )}
                  <span className="expose-romaji">{ex.romaji}</span>
                  <span className="expose-fr">{ex.fr}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <footer className="bottom-bar">
          <button className="btn btn-primary btn-big" onClick={advance}>
            Continuer
          </button>
        </footer>
        {pauseOverlay}
      </div>
    );
  }

  // ---- Écran carte (fiche de découverte ou QCM) ----
  if (!cardItem || !qcm) return null;
  const card = cardItem.card;
  const isPhrase = card.kind === 'phrase';
  const showReading = isPhrase && card.kanji !== card.kana;

  return (
    <div className="screen session">
      {header}

      <div className="session-meta">
        <span className={`tag ${cardItem.isNew ? 'tag-new' : ''}`}>
          {cardItem.tag ?? (cardItem.isNew ? 'Nouveau' : 'Révision')}
        </span>
        <span className="tag-family">
          {cardTheme(card) === plan.title ? plan.title : `${plan.title} · ${cardTheme(card)}`}
        </span>
        <span className="session-timer">
          {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
        </span>
      </div>

      {cardItem.intro && showIntro ? (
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
                  {card.kanji}
                </div>
                {showReading && (
                  <div className="reading-sub jp" lang="ja">
                    {card.kana}
                  </div>
                )}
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
            {qcm.mode === 'qcm-jp-fr' && card.kind === 'phrase' && (
              <>
                <div className="phrase-hero jp" lang="ja">
                  {card.kanji}
                </div>
                {showReading && (
                  <div className="reading-sub jp" lang="ja">
                    {card.kana}
                  </div>
                )}
                <div className="prompt-sub">{card.romaji}</div>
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
                    setAnswer(
                      (prev) => prev ?? { choiceIndex: i, correct: choice.correct, at: Date.now() },
                    )
                  }
                >
                  <span
                    className={jpChoice ? 'jp choice-main' : 'choice-main'}
                    lang={jpChoice ? 'ja' : undefined}
                  >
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

      {pauseOverlay}
    </div>
  );
}
