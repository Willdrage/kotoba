import { phraseCard, scene, type PhraseGroup } from './phrases';
import type { PhraseCard } from './types';

// Verbes essentiels du voyage, en forme polie (〜ます) — celle qu'on emploie
// avec des inconnus. La note donne la forme neutre (dictionnaire) et un usage.

let n = 2000;
const v = (kanji: string, kana: string, romaji: string, french: string, note?: string) =>
  phraseCard('verbes', 'verbe', n++, kanji, kana, romaji, french, note);

export const VERB_GROUPS: PhraseGroup[] = [
  scene('verbes-1', 'Verbes — l’essentiel', [
    v('行きます', 'いきます', 'ikimasu', 'aller', 'Forme neutre : iku. « Kyōto ni ikimasu » — je vais à Kyōto.'),
    v('来ます', 'きます', 'kimasu', 'venir', 'Forme neutre : kuru (irrégulier).'),
    v('帰ります', 'かえります', 'kaerimasu', 'rentrer (chez soi, à l’hôtel)', 'Forme neutre : kaeru.'),
    v('食べます', 'たべます', 'tabemasu', 'manger', 'Forme neutre : taberu. Négatif : tabemasen.'),
    v('飲みます', 'のみます', 'nomimasu', 'boire', 'Forme neutre : nomu.'),
    v('見ます', 'みます', 'mimasu', 'voir, regarder', 'Forme neutre : miru.'),
    v('聞きます', 'ききます', 'kikimasu', 'écouter ; demander', 'Forme neutre : kiku. Les deux sens : écouter de la musique, poser une question.'),
    v('話します', 'はなします', 'hanashimasu', 'parler', 'Forme neutre : hanasu.'),
    v('分かります', 'わかります', 'wakarimasu', 'comprendre', 'Forme neutre : wakaru. « Wakarimasen » — je ne comprends pas.'),
    v('寝ます', 'ねます', 'nemasu', 'dormir, se coucher', 'Forme neutre : neru.'),
  ]),
  scene('verbes-2', 'Verbes — en déplacement', [
    v('あります', 'あります', 'arimasu', 'il y a (objets, lieux)', 'Forme neutre : aru. Pour les choses inanimées : « ATM ga arimasu ka ? »'),
    v('います', 'います', 'imasu', 'il y a (personnes, animaux)', 'Forme neutre : iru. Pour les êtres vivants uniquement.'),
    v('買います', 'かいます', 'kaimasu', 'acheter', 'Forme neutre : kau.'),
    v('払います', 'はらいます', 'haraimasu', 'payer', 'Forme neutre : harau.'),
    v('乗ります', 'のります', 'norimasu', 'monter (train, bus, taxi)', 'Forme neutre : noru. Avec « ni » : densha ni norimasu.'),
    v('降ります', 'おります', 'orimasu', 'descendre (d’un véhicule)', 'Forme neutre : oriru. « Tsugi de orimasu » — je descends à la prochaine.'),
    v('待ちます', 'まちます', 'machimasu', 'attendre', 'Forme neutre : matsu. « Matte kudasai ! » — attendez !'),
    v('歩きます', 'あるきます', 'arukimasu', 'marcher', 'Forme neutre : aruku.'),
    v('使います', 'つかいます', 'tsukaimasu', 'utiliser', 'Forme neutre : tsukau. « Kore, tsukatte mo ii desu ka ? »'),
    v('もらいます', 'もらいます', 'moraimasu', 'recevoir', 'Forme neutre : morau. Base de « moraemasu ka » — pourriez-vous… ?'),
  ]),
];

export const VERB_CARDS: readonly PhraseCard[] = VERB_GROUPS.flatMap((g) => g.cards);
