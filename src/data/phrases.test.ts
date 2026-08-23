import { describe, expect, it } from 'vitest';
import { ALL_CARDS } from './cards';
import { PATTERN_CARDS } from './patterns';
import { PHRASE_CARDS } from './phrases';
import { VERB_CARDS } from './verbs';
import { romajiMatchesKana } from '../lib/romaji';

const TEXT_CARDS = [...PHRASE_CARDS, ...VERB_CARDS, ...PATTERN_CARDS];

describe('decks phrases, verbes et motifs', () => {
  it('ont un volume raisonnable', () => {
    expect(PHRASE_CARDS.length).toBeGreaterThanOrEqual(100);
    expect(VERB_CARDS.length).toBe(20);
    expect(PATTERN_CARDS.length).toBe(18);
  });

  it('n’ont aucun id en double (tous decks confondus)', () => {
    expect(new Set(ALL_CARDS.map((c) => c.id)).size).toBe(ALL_CARDS.length);
  });

  it('sont en kana uniquement (pas de kanji, police embarquée oblige)', () => {
    for (const c of TEXT_CARDS) {
      for (const ch of c.kana) {
        const cp = ch.codePointAt(0)!;
        const isKanaOrPunct =
          (cp >= 0x3000 && cp <= 0x30ff) || ch === '〜' || ch === '！' || ch === '？';
        expect(isKanaOrPunct, `${c.id} contient « ${ch} »`).toBe(true);
      }
    }
  });

  it('ont un romaji cohérent avec le kana', () => {
    for (const c of TEXT_CARDS) {
      expect(romajiMatchesKana(c.kana, c.romaji), `${c.kana} ≠ ${c.romaji}`).toBe(true);
    }
  });

  it('ont tous un français non vide et une scène', () => {
    for (const c of TEXT_CARDS) {
      expect(c.french.length, c.id).toBeGreaterThan(2);
      expect(c.scene.length, c.id).toBeGreaterThan(2);
    }
  });

  it('les phrases à seulement comprendre sont marquées recognition', () => {
    const recognition = TEXT_CARDS.filter((c) => c.skill === 'recognition');
    expect(recognition.length).toBeGreaterThanOrEqual(3);
  });
});
