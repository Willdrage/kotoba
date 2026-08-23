import { describe, expect, it } from 'vitest';
import { ALL_CARDS } from '../data/cards';
import { KANA_CARDS, kanaLabel } from '../data/kana';
import { PHRASE_CARDS } from '../data/phrases';
import { buildQcm } from './qcm';

const byGlyph = new Map(KANA_CARDS.map((c) => [c.glyph, c]));

describe('QCM', () => {
  it('produit toujours 4 choix uniques dont la bonne réponse', () => {
    for (const card of KANA_CARDS) {
      for (const seed of ['s1', 's2']) {
        const qcm = buildQcm(card, KANA_CARDS, `${card.id}:${seed}`);
        expect(qcm.choices.length).toBe(4);
        expect(new Set(qcm.choices.map((c) => c.text)).size).toBe(4);
        expect(qcm.choices.filter((c) => c.correct).length).toBe(1);
        const correct = qcm.choices.find((c) => c.correct)!;
        expect(correct.text).toBe(qcm.mode === 'qcm-kana-romaji' ? kanaLabel(card) : card.glyph);
      }
    }
  });

  it('est stable pour une même graine', () => {
    const card = byGlyph.get('し')!;
    const a = buildQcm(card, KANA_CARDS, 'graine');
    const b = buildQcm(card, KANA_CARDS, 'graine');
    expect(a).toEqual(b);
  });

  it('privilégie le groupe de confusion comme distracteur (シ → ツ)', () => {
    const shi = byGlyph.get('シ')!;
    const qcm = buildQcm(shi, KANA_CARDS, 'x', 'qcm-romaji-kana');
    const texts = qcm.choices.map((c) => c.text);
    expect(texts).toContain('シ');
    expect(texts).toContain('ツ'); // le piège classique est présent
  });

  it('ne propose jamais deux fois le même romaji (ぢ ≠ じ affichés)', () => {
    const ji = byGlyph.get('じ')!;
    for (let i = 0; i < 20; i++) {
      const qcm = buildQcm(ji, KANA_CARDS, `seed${i}`, 'qcm-kana-romaji');
      const texts = qcm.choices.map((c) => c.text);
      expect(new Set(texts).size).toBe(4);
    }
  });

  it('interroge dans les deux directions selon la graine', () => {
    const card = byGlyph.get('あ')!;
    const modes = new Set<string>();
    for (let i = 0; i < 30; i++) {
      modes.add(buildQcm(card, KANA_CARDS, `d${i}`).mode);
    }
    expect(modes.size).toBe(2);
  });

  it('construit des QCM valides pour toutes les cartes de texte, dans les deux directions', () => {
    const textCards = ALL_CARDS.filter((c) => c.kind === 'phrase');
    for (const card of textCards) {
      for (const mode of ['qcm-jp-fr', 'qcm-fr-jp'] as const) {
        const qcm = buildQcm(card, ALL_CARDS, `${card.id}:x`, mode);
        expect(qcm.choices.length).toBe(4);
        expect(new Set(qcm.choices.map((c) => c.text)).size).toBe(4);
        expect(qcm.choices.filter((c) => c.correct).length).toBe(1);
        const correct = qcm.choices.find((c) => c.correct)!;
        expect(correct.text).toBe(mode === 'qcm-jp-fr' ? card.french : card.kanji);
        if (mode === 'qcm-jp-fr') {
          expect(qcm.prompt).toBe(card.kanji);
          expect(qcm.promptSub).toBe(card.romaji);
        } else {
          expect(qcm.prompt).toBe(card.french);
          // sous-texte : la lecture kana, ou le romaji si écriture = lecture
          expect(correct.sub).toBe(card.kanji !== card.kana ? card.kana : card.romaji);
        }
      }
    }
  });

  it('privilégie la même scène comme distracteur de phrase', () => {
    const card = PHRASE_CARDS.find((c) => c.id === 'phrase:ふたりです')!;
    const qcm = buildQcm(card, ALL_CARDS, 'seed', 'qcm-jp-fr');
    const others = qcm.choices.filter((c) => !c.correct);
    const sameScene = others.filter((o) => {
      const c = PHRASE_CARDS.find((p) => p.id === o.cardId);
      return c?.scene === card.scene;
    });
    expect(sameScene.length).toBe(3);
  });
});
