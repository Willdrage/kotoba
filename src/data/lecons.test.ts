import { describe, expect, it } from 'vitest';
import { romajiMatchesKana } from '../lib/romaji';
import { ALL_CARDS } from './cards';
import { HORS_PARCOURS_IDS, LESSON_CARDS, LESSONS } from './lecons';

const byId = new Map(ALL_CARDS.map((c) => [c.id, c]));
const TEXT_IDS = ALL_CARDS.filter((c) => c.kind === 'phrase').map((c) => c.id);

function isKanaOrPunct(ch: string): boolean {
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x3000 && cp <= 0x30ff) || ch === '〜' || ch === '！' || ch === '？';
}

function isKanji(ch: string): boolean {
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x4e00 && cp <= 0x9fff) || ch === '々';
}

describe('programme en leçons', () => {
  it('a un vrai programme : au moins 18 leçons numérotées sans trou', () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(18);
    LESSONS.forEach((l, i) => expect(l.numero, l.id).toBe(i + 1));
  });

  it('chaque leçon a un fil conducteur, au moins un exposé et des cartes', () => {
    for (const l of LESSONS) {
      expect(l.fil.length, l.id).toBeGreaterThan(10);
      expect(l.steps.some((s) => s.kind === 'expose'), l.id).toBe(true);
      const nCards = l.steps.flatMap((s) => (s.kind === 'cards' ? s.cardIds : [])).length;
      expect(nCards, l.id).toBeGreaterThanOrEqual(5);
      expect(nCards, l.id).toBeLessThanOrEqual(20);
    }
  });

  it('toutes les cartes citées existent', () => {
    for (const l of LESSONS) {
      for (const s of l.steps) {
        if (s.kind !== 'cards') continue;
        for (const id of s.cardIds) expect(byId.has(id), `${l.id} → ${id}`).toBe(true);
      }
    }
    for (const id of HORS_PARCOURS_IDS) expect(byId.has(id), id).toBe(true);
  });

  it('chaque carte de texte est dans exactement une leçon, ou hors parcours', () => {
    const usage = new Map<string, number>();
    for (const l of LESSONS) {
      for (const s of l.steps) {
        if (s.kind !== 'cards') continue;
        for (const id of s.cardIds) usage.set(id, (usage.get(id) ?? 0) + 1);
      }
    }
    for (const [id, n] of usage) expect(n, `${id} en double`).toBe(1);
    for (const id of TEXT_IDS) {
      const covered = usage.has(id) || HORS_PARCOURS_IDS.includes(id);
      expect(covered, `carte orpheline : ${id}`).toBe(true);
    }
    for (const id of HORS_PARCOURS_IDS) {
      expect(usage.has(id), `${id} à la fois en leçon et hors parcours`).toBe(false);
    }
  });

  it('les exposés ont un contenu valide (kana pur, romaji cohérent, kanji couverts)', async () => {
    const coverage = new Set(
      (await import('../assets/fonts/coverage.json')).default.kanji as string,
    );
    for (const l of LESSONS) {
      for (const s of l.steps) {
        if (s.kind !== 'expose') continue;
        expect(s.title.length, l.id).toBeGreaterThan(3);
        expect(s.body.length, l.id).toBeGreaterThanOrEqual(1);
        for (const ex of s.examples ?? []) {
          for (const ch of ex.kana) {
            expect(isKanaOrPunct(ch), `${l.id} : lecture d'exemple contient « ${ch} »`).toBe(true);
          }
          for (const ch of ex.jp) {
            expect(
              isKanaOrPunct(ch) || isKanji(ch) || /[A-Za-zÀ-ÿ0-9 .,'’-]/.test(ch),
              `${l.id} : exemple contient « ${ch} »`,
            ).toBe(true);
            if (isKanji(ch)) {
              expect(coverage.has(ch), `${l.id} : « ${ch} » absent de la police — npm run assets`).toBe(true);
            }
          }
          expect(
            romajiMatchesKana(ex.kana, ex.romaji),
            `${l.id} : ${ex.kana} ≠ ${ex.romaji}`,
          ).toBe(true);
          expect(ex.fr.length, l.id).toBeGreaterThan(2);
        }
      }
    }
  });

  it('les cartes de leçon ont des ids uniques et sont dans ALL_CARDS', () => {
    expect(new Set(LESSON_CARDS.map((c) => c.id)).size).toBe(LESSON_CARDS.length);
    for (const c of LESSON_CARDS) expect(byId.get(c.id)).toBe(c);
  });
});
