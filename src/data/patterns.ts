import { phraseCard, scene, type PhraseGroup } from './phrases';
import type { PhraseCard } from './types';

// Motifs de phrases : des patrons productifs avec un emplacement substituable
// (〜) pour fabriquer ses propres phrases plutôt que réciter.

let n = 3000;
const m = (kanji: string, kana: string, romaji: string, french: string, note?: string) =>
  phraseCard('motifs', 'motif', n++, kanji, kana, romaji, french, note);

export const PATTERN_GROUPS: PhraseGroup[] = [
  scene('motifs-1', 'Motifs — demander', [
    m('〜はどこですか', '〜はどこですか', '… wa doko desu ka', 'Où est … ?', 'eki wa doko desu ka — où est la gare ? Marche pour tout lieu.'),
    m('〜をください', '〜をください', '… o kudasai', 'Donnez-moi …, s’il vous plaît', 'kore o kudasai — commander, acheter, demander un objet.'),
    m('〜をお願いします', '〜をおねがいします', '… o onegai shimasu', '…, s’il vous plaît', 'Plus doux que kudasai ; parfait pour les services : okaikei o onegai shimasu.'),
    m('〜はありますか', '〜はありますか', '… wa arimasu ka', 'Avez-vous … ?', 'eigo no menyū wa arimasu ka — pour demander si une chose existe.'),
    m('〜てもいいですか', '〜てもいいですか', '… te mo ii desu ka', 'Puis-je … ?', 'Demande de permission : shashin o totte mo ii desu ka.'),
    m('〜てもらえますか', '〜てもらえますか', '… te moraemasu ka', 'Pourriez-vous … ?', 'Demande de service : kaite moraemasu ka — pouvez-vous l’écrire ?'),
    m('〜たいです', '〜たいです', '… tai desu', 'Je voudrais … (faire)', 'Sur la base du verbe : ikitai desu (aller), tabetai desu (manger).'),
    m('〜が欲しいです', '〜がほしいです', '… ga hoshii desu', 'Je voudrais … (objet)', 'Pour un objet : mizu ga hoshii desu. Pour une action → 〜tai desu.'),
    m('〜はいくらですか', '〜はいくらですか', '… wa ikura desu ka', 'Combien coûte … ?', 'kore wa ikura desu ka — l’essentiel du shopping.'),
  ]),
  scene('motifs-2', 'Motifs — situer et conjuguer', [
    m('〜は何ですか', '〜はなんですか', '… wa nan desu ka', 'Qu’est-ce que … ?', 'kore wa nan desu ka — devant un plat mystérieux.'),
    m('〜は何時ですか', '〜はなんじですか', '… wa nanji desu ka', 'À quelle heure est … ?', 'chekkuauto wa nanji desu ka — horaires de tout.'),
    m('〜までお願いします', '〜までおねがいします', '… made onegai shimasu', 'Jusqu’à …, s’il vous plaît', 'En taxi : eki made onegai shimasu — à la gare.'),
    m('〜に行きたいです', '〜にいきたいです', '… ni ikitai desu', 'Je veux aller à …', 'Combine le motif 〜tai avec un lieu : asakusa ni ikitai desu.'),
    m('〜が好きです', '〜がすきです', '… ga suki desu', 'J’aime …', 'rāmen ga suki desu. Beaucoup : daisuki desu.'),
    m('〜ができません', '〜ができません', '… ga dekimasen', 'Je ne peux pas … / ne sais pas …', 'nihongo ga dekimasen — et pour les capacités en général.'),
    m('〜抜きでお願いします', '〜ぬきでおねがいします', '… nuki de onegai shimasu', 'Sans …, s’il vous plaît', 'wasabi nuki de — l’allié des palais sensibles.'),
    m('〜から〜まで', '〜から〜まで', '… kara … made', 'De … à …', 'tōkyō kara kyōto made — espace et temps : nanji kara nanji made ?'),
    m('〜ます・〜ません・〜ました', '〜ます・〜ません・〜ました', '… masu / … masen / … mashita', 'présent / négatif / passé', 'La conjugaison polie tient en trois formes : tabemasu, tabemasen, tabemashita.'),
  ]),
];

export const PATTERN_CARDS: readonly PhraseCard[] = PATTERN_GROUPS.flatMap((g) => g.cards);
