import { describe, expect, it } from 'vitest';
import coverage from '../assets/fonts/coverage.json';
import { romajiMatchesKana } from '../lib/romaji';
import { ALL_CARDS } from './cards';
import { NIVEAU3_CARDS } from './niveau3';
import { NIVEAU4_CARDS } from './niveau4';
import { PATTERN_CARDS } from './patterns';
import { LESSON_CARDS } from './lecons';
import { PHRASE_CARDS } from './phrases';
import { VERB_CARDS } from './verbs';
import { VOCAB_CARDS } from './vocab';

const TEXT_CARDS = [
  ...PHRASE_CARDS,
  ...VERB_CARDS,
  ...PATTERN_CARDS,
  ...NIVEAU3_CARDS,
  ...NIVEAU4_CARDS,
  ...VOCAB_CARDS,
  ...LESSON_CARDS,
];

function isKanaOrPunct(ch: string): boolean {
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x3000 && cp <= 0x30ff) || ch === '〜' || ch === '！' || ch === '？';
}

function isKanji(ch: string): boolean {
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x4e00 && cp <= 0x9fff) || ch === '々';
}

describe('decks phrases, verbes, motifs et niveaux', () => {
  it('ont un volume raisonnable', () => {
    expect(PHRASE_CARDS.length).toBeGreaterThanOrEqual(100);
    expect(VERB_CARDS.length).toBe(20);
    expect(PATTERN_CARDS.length).toBe(18);
    expect(NIVEAU3_CARDS.length).toBeGreaterThanOrEqual(50);
    expect(NIVEAU4_CARDS.length).toBeGreaterThanOrEqual(30);
  });

  it('n’ont aucun id en double (tous decks confondus)', () => {
    expect(new Set(ALL_CARDS.map((c) => c.id)).size).toBe(ALL_CARDS.length);
  });

  it('ont une lecture (kana) en kana uniquement', () => {
    for (const c of TEXT_CARDS) {
      for (const ch of c.kana) {
        expect(isKanaOrPunct(ch), `${c.id} : lecture contient « ${ch} »`).toBe(true);
      }
    }
  });

  it('ont une écriture naturelle en kana + kanji uniquement', () => {
    for (const c of TEXT_CARDS) {
      expect(c.kanji.length, c.id).toBeGreaterThan(0);
      for (const ch of c.kanji) {
        expect(isKanaOrPunct(ch) || isKanji(ch), `${c.id} : écriture contient « ${ch} »`).toBe(
          true,
        );
      }
    }
  });

  it('tous les kanji du contenu sont couverts par la police embarquée', () => {
    const covered = new Set(coverage.kanji);
    for (const c of TEXT_CARDS) {
      for (const ch of c.kanji) {
        if (isKanji(ch)) {
          expect(covered.has(ch), `${c.id} : « ${ch} » absent de la police — npm run assets`).toBe(
            true,
          );
        }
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
      expect(c.french.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.scene.length, c.id).toBeGreaterThan(2);
    }
  });

  it('les phrases à seulement comprendre sont marquées recognition', () => {
    const recognition = TEXT_CARDS.filter((c) => c.skill === 'recognition');
    expect(recognition.length).toBeGreaterThanOrEqual(5);
  });
});
