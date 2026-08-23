import { phraseCard, scene, type PhraseGroup } from './phrases';
import type { CardSkill, PhraseCard } from './types';

// Niveau 4 — S'exprimer : donner son avis, parler de ses projets, lier ses
// phrases, et le cran de politesse au-dessus. Là où les échanges deviennent
// de vraies conversations.

let n = 5000;
const e = (
  kanji: string,
  kana: string,
  romaji: string,
  french: string,
  note?: string,
  skill: CardSkill = 'production',
) => phraseCard('phrases', 'phrase', n++, kanji, kana, romaji, french, note, skill);
const g = (kanji: string, kana: string, romaji: string, french: string, note?: string) =>
  phraseCard('motifs', 'motif', n++, kanji, kana, romaji, french, note);

export const NIVEAU4_GROUPS: PhraseGroup[] = [
  scene('avis', 'Donner son avis', [
    g('〜と思います', '〜とおもいます', '… to omoimasu', 'Je pense que …', 'Après une forme neutre : oishii to omoimasu — je trouve ça bon. Adoucit toute affirmation.'),
    e('すごいですね', 'すごいですね', 'sugoi desu ne', 'C’est impressionnant !', 'Le compliment universel. Familier : sugoi ! seul.'),
    e('なるほど', 'なるほど', 'naruhodo', 'Je vois / effectivement', 'Montre qu’on suit la conversation — très apprécié en écoute active.'),
    e('そうですね', 'そうですね', 'sō desu ne', 'Oui, c’est vrai / voyons…', 'Acquiescement doux, ou gagne-temps avant de répondre. Omniprésent.'),
    e('多分', 'たぶん', 'tabun', 'peut-être, sans doute'),
    e('本当ですか', 'ほんとうですか', 'hontō desu ka', 'Vraiment ?', 'Marque l’intérêt plus que le doute. Familier : hontō ni ?!'),
    e('残念です', 'ざんねんです', 'zannen desu', 'C’est dommage', 'Regret poli : un lieu fermé, un plat épuisé.'),
    e('しょうがないですね', 'しょうがないですね', 'shōganai desu ne', 'Tant pis, on n’y peut rien', 'Philosophie nationale — accepter l’inévitable avec le sourire.'),
    e('びっくりしました', 'びっくりしました', 'bikkuri shimashita', 'Ça m’a surpris !'),
  ]),
  scene('projets', 'Envies et projets', [
    g('〜つもりです', '〜つもりです', '… tsumori desu', 'J’ai l’intention de …', 'Après un verbe neutre : kyōto ni iku tsumori desu.'),
    g('〜予定です', '〜よていです', '… yotei desu', 'Il est prévu que …', 'Plus factuel que tsumori — un plan déjà arrêté.'),
    g('〜てみたいです', '〜てみたいです', '… te mitai desu', 'J’aimerais essayer de …', 'tabete mitai desu — je voudrais goûter. Curiosité polie.'),
    g('〜すぎます', '〜すぎます', '… sugimasu', 'trop …', 'takasugimasu — trop cher. Sur la base de l’adjectif : taka(i) + sugimasu.'),
    g('〜てから', '〜てから', '… te kara', 'après avoir …', 'tabete kara ikimasu — j’irai après avoir mangé.'),
    g('〜前に', '〜まえに', '… mae ni', 'avant de …', 'neru mae ni — avant de dormir. Avec un verbe neutre.'),
    g('〜ながら', '〜ながら', '… nagara', 'tout en …', 'arukinagara tabemasu — manger en marchant (mal vu au Japon, justement !).'),
    e('もうすぐ', 'もうすぐ', 'mō sugu', 'bientôt, dans un instant'),
    e('まだです', 'まだです', 'mada desu', 'pas encore', 'Réponse toute faite : « Kyōto ni ikimashita ka ? » — « Mada desu ».'),
  ]),
  scene('liaisons', 'Lier ses phrases', [
    g('〜から', '〜から', '… kara', 'parce que …', 'La cause avant la conséquence : takai kara kaimasen — c’est cher, donc je n’achète pas.'),
    g('〜ので', '〜ので', '… node', 'comme …, puisque …', 'Plus doux et poli que kara — parfait pour s’excuser ou demander.'),
    e('でも', 'でも', 'demo', 'mais', 'En début de phrase. À l’intérieur : ga.'),
    e('それから', 'それから', 'sorekara', 'ensuite, et puis'),
    e('だから', 'だから', 'dakara', 'donc, c’est pourquoi'),
    g('〜たら', '〜たら', '… tara', 'si … / quand …', 'ame ga futtara — s’il pleut. La condition la plus passe-partout.'),
    g('〜時', '〜とき', '… toki', 'au moment où …', 'nihon ni kita toki — quand je suis venu au Japon.'),
    g('〜より〜のほうが', '〜より〜のほうが', '… yori … no hō ga', '… est plus … que …', 'basu yori densha no hō ga hayai desu — le train est plus rapide que le bus.'),
    g('〜かもしれません', '〜かもしれません', '… kamo shiremasen', 'il se peut que …', 'Incertitude polie : ame kamo shiremasen — il va peut-être pleuvoir.'),
  ]),
  scene('politesse-sup', 'Politesse — niveau supérieur', [
    g('〜ていただけますか', '〜ていただけますか', '… te itadakemasu ka', 'Pourriez-vous … ? (très poli)', 'Le cran au-dessus de moraemasu ka — pour une vraie faveur.'),
    e('お願いがあります', 'おねがいがあります', 'onegai ga arimasu', 'J’ai une faveur à vous demander', 'Prépare l’interlocuteur — puis expose ta demande.'),
    e('お先にどうぞ', 'おさきにどうぞ', 'osaki ni dōzo', 'Après vous, je vous en prie', 'Ascenseur, porte, file — toujours bien reçu.'),
    e('おかげさまで', 'おかげさまで', 'okagesama de', 'Grâce à vous / Dieu merci', 'Réponse modeste à « genki desu ka ? » : okagesama de, genki desu.'),
    e('とんでもないです', 'とんでもないです', 'tondemonai desu', 'Pas du tout, je vous en prie', 'Refuse modestement un compliment ou un remerciement appuyé.'),
    e('ようこそ', 'ようこそ', 'yōkoso', 'Bienvenue !', 'Tu l’entendras en arrivant — yōkoso nihon e ! Rien à répondre.', 'recognition'),
    e('かしこまりました', 'かしこまりました', 'kashikomarimashita', 'Bien entendu (dit par le staff)', 'Le « très bien, monsieur » du service japonais. À reconnaître, pas à dire.', 'recognition'),
    e('お気をつけて', 'おきをつけて', 'o-ki o tsukete', 'Prenez soin de vous (au départ)', 'Version très polie de ki o tsukete — souvent dite en te raccompagnant.', 'recognition'),
  ]),
];

export const NIVEAU4_CARDS: readonly PhraseCard[] = NIVEAU4_GROUPS.flatMap((g) => g.cards);
