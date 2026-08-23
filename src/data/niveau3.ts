import { phraseCard, scene, type PhraseGroup } from './phrases';
import type { PhraseCard } from './types';

// Niveau 3 — Construire ses phrases : nombres, compteurs, temps, adjectifs,
// mots interrogatifs et particules. Le socle pour fabriquer du sur-mesure.

let n = 4000;
const c = (kanji: string, kana: string, romaji: string, french: string, note?: string) =>
  phraseCard('vocab', 'vocab', n++, kanji, kana, romaji, french, note);
// préfixe distinct : la particule に partagerait sinon l'id du nombre 二 (に)
const part = (kanji: string, kana: string, romaji: string, french: string, note?: string) =>
  phraseCard('motifs', 'part', n++, kanji, kana, romaji, french, note);

export const NIVEAU3_GROUPS: PhraseGroup[] = [
  scene('nombres-1', 'Nombres — de 1 à 10', [
    c('一', 'いち', 'ichi', 'un'),
    c('二', 'に', 'ni', 'deux'),
    c('三', 'さん', 'san', 'trois'),
    c('四', 'よん', 'yon', 'quatre', 'Aussi « shi », évité car homophone de 死 (mort). yon est le réflexe sûr.'),
    c('五', 'ご', 'go', 'cinq'),
    c('六', 'ろく', 'roku', 'six'),
    c('七', 'なな', 'nana', 'sept', 'Aussi « shichi », facilement confondu avec ichi — nana est plus clair.'),
    c('八', 'はち', 'hachi', 'huit'),
    c('九', 'きゅう', 'kyū', 'neuf', 'Aussi « ku » dans certaines dates/heures : ku-ji = 9 h.'),
    c('十', 'じゅう', 'jū', 'dix', 'Ensuite ça se combine : jū-ichi = 11, ni-jū = 20, ni-jū-go = 25.'),
  ]),
  scene('nombres-2', 'Compter — argent et objets', [
    c('百', 'ひゃく', 'hyaku', 'cent', 'san-byaku (300) et rop-pyaku (600) changent de son — l’oreille s’y fait.'),
    c('千', 'せん', 'sen', 'mille'),
    c('万', 'まん', 'man', 'dix mille', 'L’unité clé des prix japonais : ichi-man en ≈ 60 €. Pas de « cent mille » : jū-man.'),
    c('〜円', '〜えん', '… en', '… yens', 'Se prononce « en », jamais « yen ». sen-en = 1000 ¥.'),
    c('〜個', '〜こ', '… ko', '… (petits objets)', 'Compteur générique des petits objets : mikan o ni-ko kudasai.'),
    c('一つ・二つ・三つ', 'ひとつ・ふたつ・みっつ', 'hitotsu futatsu mittsu', 'un · deux · trois (choses)', 'Le compteur universel de secours — marche pour presque tout au restaurant.'),
    c('一人・二人・三人', 'ひとり・ふたり・さんにん', 'hitori futari sannin', 'une · deux · trois personnes', 'hitori et futari sont irréguliers ; ensuite : san-nin, yo-nin…'),
    c('〜枚', '〜まい', '… mai', '… (objets plats)', 'Billets, tickets, feuilles : kippu o ni-mai kudasai.'),
    c('〜本', '〜ほん', '… hon', '… (objets longs)', 'Bouteilles, parapluies : le son varie — ippon, ni-hon, san-bon.'),
  ]),
  scene('temps', 'L’heure et le temps', [
    c('今', 'いま', 'ima', 'maintenant', '« Ima nanji desu ka ? » — quelle heure est-il ?'),
    c('今日', 'きょう', 'kyō', 'aujourd’hui'),
    c('明日', 'あした', 'ashita', 'demain'),
    c('昨日', 'きのう', 'kinō', 'hier'),
    c('朝', 'あさ', 'asa', 'le matin', 'asagohan = petit-déjeuner (le « riz du matin »).'),
    c('夜', 'よる', 'yoru', 'le soir, la nuit'),
    c('〜時', '〜じ', '… ji', '… heures', 'san-ji = 3 h, jū-ji = 10 h. Attention : yo-ji (4 h), ku-ji (9 h).'),
    c('〜分', '〜ふん', '… fun', '… minutes', 'Le son varie : go-fun (5 min) mais jup-pun (10 min), san-jup-pun (30 min).'),
    c('〜曜日', '〜ようび', '… yōbi', '… (jour de la semaine)', 'getsu (lun), ka (mar), sui (mer), moku (jeu), kin (ven), do (sam), nichi (dim) + yōbi.'),
    c('週末', 'しゅうまつ', 'shūmatsu', 'le week-end'),
  ]),
  scene('adjectifs', 'Adjectifs utiles', [
    c('大きい', 'おおきい', 'ōkii', 'grand'),
    c('小さい', 'ちいさい', 'chiisai', 'petit'),
    c('高い', 'たかい', 'takai', 'cher ; haut', 'Les deux sens — au magasin, c’est « cher ». Contraire prix : yasui.'),
    c('安い', 'やすい', 'yasui', 'bon marché'),
    c('暑い', 'あつい', 'atsui', 'chaud (météo)', 'Homophone : atsui s’écrit 熱い pour un objet brûlant. À l’oral, pareil.'),
    c('寒い', 'さむい', 'samui', 'froid (météo)', 'Pour un objet ou une boisson froide : tsumetai.'),
    c('近い', 'ちかい', 'chikai', 'proche'),
    c('遠い', 'とおい', 'tōi', 'loin'),
    c('早い', 'はやい', 'hayai', 'tôt ; rapide', 'S’écrit 速い pour « rapide ». Contraires : osoi (tard/lent).'),
    c('いい', 'いい', 'ii', 'bien, bon', 'Irrégulier : passé yokatta (« c’était bien ! » — yokatta desu, très utile).'),
  ]),
  scene('questions', 'Poser des questions', [
    c('何', 'なに', 'nani', 'quoi, que', 'Devient « nan » devant d/n/t : nan desu ka, nan-ji.'),
    c('どこ', 'どこ', 'doko', 'où'),
    c('いつ', 'いつ', 'itsu', 'quand'),
    c('誰', 'だれ', 'dare', 'qui'),
    c('どうして', 'どうして', 'dōshite', 'pourquoi', 'Aussi : naze (plus écrit/formel), nande (plus familier).'),
    c('どう', 'どう', 'dō', 'comment (c’est ?)', '« Dō desu ka ? » — c’est comment ? / qu’en pensez-vous ?'),
    c('どうやって', 'どうやって', 'dōyatte', 'comment (faire)', '« Dōyatte ikimasu ka ? » — comment y va-t-on ?'),
    c('どれ', 'どれ', 'dore', 'lequel', 'dore (parmi 3+), dochira (parmi 2, aussi « quelle direction »).'),
    c('いくつ', 'いくつ', 'ikutsu', 'combien (quantité)', 'Pour un prix, préférer ikura.'),
  ]),
  scene('particules', 'Particules essentielles', [
    part('は', 'は', 'wa', '(thème) quant à …', 'Se lit « wa » ! watashi wa furansujin desu — moi, je suis français.'),
    part('が', 'が', 'ga', '(sujet)', 'Introduit ce qui existe ou ce qu’on désigne : biru ga arimasu.'),
    part('を', 'を', 'o', '(objet direct)', 'mizu o nomimasu — je bois de l’eau.'),
    part('に', 'に', 'ni', '(destination, heure)', 'kyōto ni ikimasu · san-ji ni — à Kyōto, à 3 h.'),
    part('で', 'で', 'de', '(lieu d’action, moyen)', 'densha de ikimasu (en train) · konbini de kaimasu (au konbini).'),
    part('へ', 'へ', 'e', '(direction)', 'Se lit « e » ! tōkyō e — vers Tōkyō. Presque interchangeable avec ni.'),
    part('と', 'と', 'to', 'et ; avec', 'pan to mizu (du pain et de l’eau) · tomodachi to (avec un ami).'),
    part('も', 'も', 'mo', 'aussi', 'watashi mo — moi aussi. Remplace wa/ga/o.'),
    part('の', 'の', 'no', '(possession, lien)', 'watashi no pasupōto — mon passeport. A no B = le B de A.'),
  ]),
];

export const NIVEAU3_CARDS: readonly PhraseCard[] = NIVEAU3_GROUPS.flatMap((g) => g.cards);
