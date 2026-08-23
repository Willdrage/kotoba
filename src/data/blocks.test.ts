import { describe, expect, it } from 'vitest';
import { BLOCKS } from './blocks';
import { KANA_CARDS } from './kana';

describe('blocs kana et rappels', () => {
  const lessons = BLOCKS.filter((b) => b.kind === 'lecon');
  const pieges = BLOCKS.filter((b) => b.id.endsWith('-pieges'));
  const rappels = BLOCKS.find((b) => b.id === 'rappels-connues');

  it('les leçons kana couvrent chaque kana exactement une fois', () => {
    const seen = new Map<string, number>();
    for (const b of lessons) {
      for (const c of b.cards) seen.set(c.id, (seen.get(c.id) ?? 0) + 1);
    }
    expect(seen.size).toBe(KANA_CARDS.length);
    expect([...seen.values()].every((n) => n === 1)).toBe(true);
  });

  it('a des blocs d’environ 5 minutes (5 à 12 cartes)', () => {
    for (const b of lessons) {
      expect(b.cards.length, b.id).toBeGreaterThanOrEqual(5);
      expect(b.cards.length, b.id).toBeLessThanOrEqual(12);
    }
  });

  it('a des ids uniques et aucun bloc vide', () => {
    expect(new Set(BLOCKS.map((b) => b.id)).size).toBe(BLOCKS.length);
    for (const b of BLOCKS) expect(b.cards.length, b.id).toBeGreaterThan(0);
  });

  it('les exercices de pièges regroupent les confusions du bon script', () => {
    expect(pieges.length).toBe(2);
    for (const d of pieges) {
      expect(d.cards.length).toBeGreaterThanOrEqual(15);
      for (const c of d.cards) {
        expect(c.kind).toBe('kana');
        if (c.kind !== 'kana') continue;
        expect(c.confusionGroup).toBeDefined();
        expect(c.script).toBe(d.section === 'Hiragana' ? 'hiragana' : 'katakana');
      }
    }
  });

  it('le bloc Rappels contient les formules hors parcours', () => {
    expect(rappels).toBeDefined();
    expect(rappels!.kind).toBe('exercice');
    expect(rappels!.cards.length).toBeGreaterThanOrEqual(3);
  });

  it('respecte l’ordre d’introduction du deck à l’intérieur d’un bloc kana', () => {
    for (const b of lessons) {
      for (let i = 1; i < b.cards.length; i++) {
        expect(b.cards[i].order).toBeGreaterThan(b.cards[i - 1].order);
      }
    }
  });
});
