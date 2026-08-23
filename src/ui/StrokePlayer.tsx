import { useEffect, useRef, useState } from 'react';
import kanaStrokes from '../data/generated/kana-strokes.json';
import { familyLabel, kanaLabel } from '../data/kana';
import type { KanaCard } from '../data/types';

const STROKES = kanaStrokes as Record<string, string[]>;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function strokeStart(d: string): [number, number] | null {
  const m = d.match(/^[Mm]\s*(-?[\d.]+)[,\s]+(-?[\d.]+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** Un glyphe animé (viewBox KanjiVG 109×109). */
function StrokeGlyph({ glyph, playKey }: { glyph: string; playKey: number }) {
  const strokes = STROKES[glyph] ?? [];
  const refs = useRef<(SVGPathElement | null)[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || strokes.length === 0) return;
    const paths = refs.current.slice(0, strokes.length).filter((p): p is SVGPathElement => !!p);
    const lengths = paths.map((p) => p.getTotalLength());
    paths.forEach((p, i) => {
      p.style.strokeDasharray = String(lengths[i]);
      p.style.strokeDashoffset = String(lengths[i]);
    });
    let cancelled = false;
    let raf = 0;
    let stroke = 0;
    let start: number | null = null;
    const SPEED = 0.11; // unités KanjiVG par ms
    const PAUSE = 180; // pause entre traits
    const step = (t: number) => {
      if (cancelled || stroke >= paths.length) return;
      if (start === null) start = t;
      const len = lengths[stroke];
      const duration = len / SPEED;
      // borne basse : pendant la pause inter-traits (start dans le futur),
      // k serait négatif et ferait dépasser l'offset — la fin du trait
      // suivant flasherait (motif dash périodique).
      const k = Math.max(0, Math.min((t - start) / duration, 1));
      paths[stroke].style.strokeDashoffset = String(len * (1 - k));
      if (k >= 1) {
        stroke++;
        start = t + PAUSE;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [glyph, playKey, reduced, strokes.length]);

  if (strokes.length === 0) {
    return (
      <span className="jp stroke-fallback" lang="ja">
        {glyph}
      </span>
    );
  }

  return (
    <svg className="stroke-svg" viewBox="0 0 109 109" role="img" aria-label={`Tracé de ${glyph}`}>
      {/* fantôme : glyphe complet en filigrane */}
      {strokes.map((d, i) => (
        <path key={`g${i}`} d={d} className="stroke-ghost" />
      ))}
      {/* traits animés */}
      {strokes.map((d, i) => (
        <path
          key={`s${i}`}
          d={d}
          className="stroke-live"
          ref={(el) => {
            refs.current[i] = el;
          }}
        />
      ))}
      {/* numéros d'ordre au départ de chaque trait */}
      {strokes.map((d, i) => {
        const p = strokeStart(d);
        return p ? (
          <text key={`n${i}`} x={p[0] + 3} y={p[1] - 3} className="stroke-number">
            {i + 1}
          </text>
        ) : null;
      })}
    </svg>
  );
}

export function StrokePlayer({ card, onClose }: { card: KanaCard; onClose: () => void }) {
  const [playKey, setPlayKey] = useState(0);
  const glyphs = [...card.glyph];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Fiche ${card.glyph}`}
      onClick={onClose}
    >
      <div className="overlay-panel stroke-panel" onClick={(e) => e.stopPropagation()}>
        <div className={`stroke-glyphs ${glyphs.length > 1 ? 'stroke-glyphs-pair' : ''}`}>
          {glyphs.map((g, i) => (
            <StrokeGlyph key={`${g}${playKey}`} glyph={g} playKey={playKey + i} />
          ))}
        </div>
        <div className="stroke-info">
          <div className="stroke-romaji">{kanaLabel(card)}</div>
          <div className="stroke-family">
            {card.script === 'hiragana' ? 'Hiragana' : 'Katakana'} · {familyLabel(card.family)}
          </div>
          {card.note && <p className="card-note">{card.note}</p>}
        </div>
        <div className="stroke-actions">
          <button autoFocus className="btn" onClick={() => setPlayKey((k) => k + 1)}>
            Rejouer le tracé
          </button>
          <button className="btn btn-primary" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
