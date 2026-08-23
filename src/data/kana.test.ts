import { describe, expect, it } from 'vitest';
import { KANA_CARDS, kanaLabel, toKatakana } from './kana';

describe('deck kana', () => {
  const hira = KANA_CARDS.filter((c) => c.script === 'hiragana');
  const kata = KANA_CARDS.filter((c) => c.script === 'katakana');

  it('a les bons effectifs', () => {
    // hiragana : 46 base + 20 dakuten + 5 handakuten + っ + 33 yōon = 105
    expect(hira.length).toBe(105);
    // katakana : 105 + ー + 12 étendues = 118
    expect(kata.length).toBe(118);
    expect(KANA_CARDS.length).toBe(223);
  });

  it('n’a ni id ni glyphe en double', () => {
    const ids = new Set(KANA_CARDS.map((c) => c.id));
    const glyphs = new Set(KANA_CARDS.map((c) => c.glyph));
    expect(ids.size).toBe(KANA_CARDS.length);
    expect(glyphs.size).toBe(KANA_CARDS.length);
  });

  it('a un ordre d’introduction strictement croissant', () => {
    for (let i = 1; i < KANA_CARDS.length; i++) {
      expect(KANA_CARDS[i].order).toBeGreaterThan(KANA_CARDS[i - 1].order);
    }
  });

  it('dérive correctement les katakana', () => {
    expect(toKatakana('か')).toBe('カ');
    expect(toKatakana('きゃ')).toBe('キャ');
    expect(toKatakana('っ')).toBe('ッ');
  });

  it('a les romaji attendus sur les cas pièges', () => {
    const byGlyph = new Map(KANA_CARDS.map((c) => [c.glyph, c]));
    expect(byGlyph.get('し')!.romaji).toBe('shi');
    expect(byGlyph.get('ち')!.romaji).toBe('chi');
    expect(byGlyph.get('つ')!.romaji).toBe('tsu');
    expect(byGlyph.get('ふ')!.romaji).toBe('fu');
    expect(byGlyph.get('しゃ')!.romaji).toBe('sha');
    expect(byGlyph.get('じゃ')!.romaji).toBe('ja');
    expect(byGlyph.get('ちょ')!.romaji).toBe('cho');
    expect(byGlyph.get('シャ')!.romaji).toBe('sha');
    expect(byGlyph.get('を')!.romaji).toBe('o');
    expect(kanaLabel(byGlyph.get('ぢ')!)).toBe('ji (di)');
  });

  it('regroupe les pièges classiques du brief', () => {
    const byGlyph = new Map(KANA_CARDS.map((c) => [c.glyph, c]));
    const pairs: [string, string][] = [
      ['シ', 'ツ'],
      ['ソ', 'ン'],
      ['き', 'さ'],
      ['ね', 'れ'],
      ['ね', 'わ'],
      ['る', 'ろ'],
    ];
    for (const [a, b] of pairs) {
      const ga = byGlyph.get(a)!.confusionGroup;
      expect(ga).toBeDefined();
      expect(byGlyph.get(b)!.confusionGroup).toBe(ga);
    }
  });

  it('a des groupes de confusion homogènes en script et d’au moins 2 membres', () => {
    const groups = new Map<string, typeof KANA_CARDS[number][]>();
    for (const c of KANA_CARDS) {
      if (!c.confusionGroup) continue;
      const list = groups.get(c.confusionGroup) ?? [];
      list.push(c);
      groups.set(c.confusionGroup, list);
    }
    expect(groups.size).toBeGreaterThan(10);
    for (const members of groups.values()) {
      expect(members.length).toBeGreaterThanOrEqual(2);
      expect(new Set(members.map((m) => m.script)).size).toBe(1);
    }
  });

  it('couvre dakuten, handakuten, yōon et sokuon dans les deux scripts', () => {
    for (const script of ['hiragana', 'katakana'] as const) {
      const sub = KANA_CARDS.filter((c) => c.script === script);
      expect(sub.some((c) => c.variant === 'dakuten')).toBe(true);
      expect(sub.some((c) => c.variant === 'handakuten')).toBe(true);
      expect(sub.some((c) => c.variant === 'yoon')).toBe(true);
      expect(sub.some((c) => c.romaji === 'sokuon')).toBe(true);
    }
  });
});
