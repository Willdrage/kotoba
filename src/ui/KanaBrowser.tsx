import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppData } from '../App';
import { familyLabel, KANA_CARDS, kanaLabel } from '../data/kana';
import type { KanaCard, Script } from '../data/types';
import { StrokePlayer } from './StrokePlayer';

type Status = 'new' | 'learning' | 'review' | 'suspended';

function statusOf(data: AppData, card: KanaCard): Status {
  const s = data.schedules.get(card.id);
  if (!s) return 'new';
  if (s.suspended) return 'suspended';
  if (s.state === 'review') return 'review';
  return 'learning';
}

const STATUS_TITLES: Record<Status, string> = {
  new: 'pas encore vue',
  learning: 'en apprentissage',
  review: 'acquise',
  suspended: 'suspendue (leech)',
};

export function KanaBrowser({ data, onBack }: { data: AppData; onBack: () => void }) {
  const [script, setScript] = useState<Script>('hiragana');
  const [selected, setSelected] = useState<KanaCard | null>(null);

  // La fiche empile sa propre entrée d'historique : le retour Android la ferme
  // au lieu de quitter l'écran (App laisse passer les pops tant que la
  // sentinelle de route est en place).
  const openCard = (card: KanaCard) => {
    setSelected(card);
    history.pushState({ kotoba: 'overlay' }, '');
  };
  const closeCard = useCallback(() => {
    if (history.state?.kotoba === 'overlay') history.back();
    else setSelected(null);
  }, []);
  useEffect(() => {
    const onPop = () => setSelected(null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const families = useMemo(() => {
    const map = new Map<string, KanaCard[]>();
    for (const card of KANA_CARDS) {
      if (card.script !== script) continue;
      const list = map.get(card.family);
      if (list) list.push(card);
      else map.set(card.family, [card]);
    }
    return [...map.entries()];
  }, [script]);

  return (
    <div className="screen">
      <header className="screen-header">
        <button className="icon-btn" onClick={onBack} aria-label="Retour">
          ←
        </button>
        <h1>Kana</h1>
      </header>

      <div className="tabs" role="tablist">
        {(['hiragana', 'katakana'] as Script[]).map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={script === s}
            className={`tab ${script === s ? 'tab-active' : ''}`}
            onClick={() => setScript(s)}
          >
            {s === 'hiragana' ? 'Hiragana' : 'Katakana'}
          </button>
        ))}
      </div>

      <p className="legend">
        <span className="dot dot-review" /> acquise · <span className="dot dot-learning" /> en
        cours · <span className="dot dot-suspended" /> suspendue
      </p>

      <div className="kana-sections">
        {families.map(([family, cards]) => (
          <section key={family}>
            <h2 className="family-title">{familyLabel(family)}</h2>
            <div className="kana-grid">
              {cards.map((card) => {
                const status = statusOf(data, card);
                return (
                  <button
                    key={card.id}
                    className={`kana-tile kana-tile-${status}`}
                    onClick={() => openCard(card)}
                    title={STATUS_TITLES[status]}
                  >
                    <span className="jp kana-tile-glyph" lang="ja">
                      {card.glyph}
                    </span>
                    <span className="kana-tile-romaji">{kanaLabel(card)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {selected && <StrokePlayer card={selected} onClose={closeCard} />}
    </div>
  );
}
