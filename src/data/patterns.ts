import type { PhraseCard } from './types';
import type { PhraseGroup } from './phrases';

// Motifs de phrases : des patrons productifs avec un emplacement substituable
// (〜) pour fabriquer ses propres phrases plutôt que réciter.

let order = 3000;

function m(kana: string, romaji: string, french: string, note?: string): PhraseCard {
  return {
    id: `motif:${kana}`,
    deckId: 'motifs',
    kind: 'phrase',
    skill: 'production',
    order: order++,
    kana,
    romaji,
    french,
    scene: 'Motifs',
    note,
  };
}

export const PATTERN_GROUPS: PhraseGroup[] = [
  {
    id: 'motifs-1',
    title: 'Motifs — demander',
    cards: [
      m('〜はどこですか', '… wa doko desu ka', 'Où est … ?', 'eki wa doko desu ka — où est la gare ? Marche pour tout lieu.'),
      m('〜をください', '… o kudasai', 'Donnez-moi …, s’il vous plaît', 'kore o kudasai — commander, acheter, demander un objet.'),
      m('〜をおねがいします', '… o onegai shimasu', '…, s’il vous plaît', 'Plus doux que kudasai ; parfait pour les services : okaikei o onegai shimasu.'),
      m('〜はありますか', '… wa arimasu ka', 'Avez-vous … ?', 'eigo no menyū wa arimasu ka — pour demander si une chose existe.'),
      m('〜てもいいですか', '… te mo ii desu ka', 'Puis-je … ?', 'Demande de permission : shashin o totte mo ii desu ka.'),
      m('〜てもらえますか', '… te moraemasu ka', 'Pourriez-vous … ?', 'Demande de service : kaite moraemasu ka — pouvez-vous l’écrire ?'),
      m('〜たいです', '… tai desu', 'Je voudrais … (faire)', 'Sur la base du verbe : ikitai desu (aller), tabetai desu (manger).'),
      m('〜がほしいです', '… ga hoshii desu', 'Je voudrais … (objet)', 'Pour un objet : mizu ga hoshii desu. Pour une action → 〜tai desu.'),
      m('〜はいくらですか', '… wa ikura desu ka', 'Combien coûte … ?', 'kore wa ikura desu ka — l’essentiel du shopping.'),
    ],
  },
  {
    id: 'motifs-2',
    title: 'Motifs — situer et conjuguer',
    cards: [
      m('〜はなんですか', '… wa nan desu ka', 'Qu’est-ce que … ?', 'kore wa nan desu ka — devant un plat mystérieux.'),
      m('〜はなんじですか', '… wa nanji desu ka', 'À quelle heure est … ?', 'chekkuauto wa nanji desu ka — horaires de tout.'),
      m('〜までおねがいします', '… made onegai shimasu', 'Jusqu’à …, s’il vous plaît', 'En taxi : eki made onegai shimasu — à la gare.'),
      m('〜にいきたいです', '… ni ikitai desu', 'Je veux aller à …', 'Combine le motif 〜tai avec un lieu : asakusa ni ikitai desu.'),
      m('〜がすきです', '… ga suki desu', 'J’aime …', 'rāmen ga suki desu. Beaucoup : daisuki desu.'),
      m('〜ができません', '… ga dekimasen', 'Je ne peux pas … / ne sais pas …', 'nihongo ga dekimasen — et pour les capacités en général.'),
      m('〜ぬきでおねがいします', '… nuki de onegai shimasu', 'Sans …, s’il vous plaît', 'wasabi nuki de — l’allié des palais sensibles.'),
      m('〜から〜まで', '… kara … made', 'De … à …', 'tōkyō kara kyōto made — espace et temps : nanji kara nanji made ?'),
      m('〜ます・〜ません・〜ました', '… masu / … masen / … mashita', 'présent / négatif / passé', 'La conjugaison polie tient en trois formes : tabemasu, tabemasen, tabemashita.'),
    ],
  },
];

export const PATTERN_CARDS: readonly PhraseCard[] = PATTERN_GROUPS.flatMap((g) => g.cards);
