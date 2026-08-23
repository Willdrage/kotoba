import type { PhraseCard } from './types';
import type { PhraseGroup } from './phrases';

// Verbes essentiels du voyage, en forme polie (〜ます) — celle qu'on emploie
// avec des inconnus. La note donne la forme neutre (dictionnaire) et un usage.

let order = 2000;

function v(kana: string, romaji: string, french: string, note?: string): PhraseCard {
  return {
    id: `verbe:${kana}`,
    deckId: 'verbes',
    kind: 'phrase',
    skill: 'production',
    order: order++,
    kana,
    romaji,
    french,
    scene: 'Verbes',
    note,
  };
}

export const VERB_GROUPS: PhraseGroup[] = [
  {
    id: 'verbes-1',
    title: 'Verbes — l’essentiel',
    cards: [
      v('いきます', 'ikimasu', 'aller', 'Forme neutre : iku. « Kyōto ni ikimasu » — je vais à Kyōto.'),
      v('きます', 'kimasu', 'venir', 'Forme neutre : kuru (irrégulier).'),
      v('かえります', 'kaerimasu', 'rentrer (chez soi, à l’hôtel)', 'Forme neutre : kaeru.'),
      v('たべます', 'tabemasu', 'manger', 'Forme neutre : taberu. Négatif : tabemasen.'),
      v('のみます', 'nomimasu', 'boire', 'Forme neutre : nomu.'),
      v('みます', 'mimasu', 'voir, regarder', 'Forme neutre : miru.'),
      v('ききます', 'kikimasu', 'écouter ; demander', 'Forme neutre : kiku. Les deux sens : écouter de la musique, poser une question.'),
      v('はなします', 'hanashimasu', 'parler', 'Forme neutre : hanasu.'),
      v('わかります', 'wakarimasu', 'comprendre', 'Forme neutre : wakaru. « Wakarimasen » — je ne comprends pas.'),
      v('ねます', 'nemasu', 'dormir, se coucher', 'Forme neutre : neru.'),
    ],
  },
  {
    id: 'verbes-2',
    title: 'Verbes — en déplacement',
    cards: [
      v('あります', 'arimasu', 'il y a (objets, lieux)', 'Forme neutre : aru. Pour les choses inanimées : « ATM ga arimasu ka ? »'),
      v('います', 'imasu', 'il y a (personnes, animaux)', 'Forme neutre : iru. Pour les êtres vivants uniquement.'),
      v('かいます', 'kaimasu', 'acheter', 'Forme neutre : kau.'),
      v('はらいます', 'haraimasu', 'payer', 'Forme neutre : harau.'),
      v('のります', 'norimasu', 'monter (train, bus, taxi)', 'Forme neutre : noru. Avec « ni » : densha ni norimasu.'),
      v('おります', 'orimasu', 'descendre (d’un véhicule)', 'Forme neutre : oriru. « Tsugi de orimasu » — je descends à la prochaine.'),
      v('まちます', 'machimasu', 'attendre', 'Forme neutre : matsu. « Matte kudasai ! » — attendez !'),
      v('あるきます', 'arukimasu', 'marcher', 'Forme neutre : aruku.'),
      v('つかいます', 'tsukaimasu', 'utiliser', 'Forme neutre : tsukau. « Kore, tsukatte mo ii desu ka ? »'),
      v('もらいます', 'moraimasu', 'recevoir', 'Forme neutre : morau. Base de « moraemasu ka » — pourriez-vous… ?'),
    ],
  },
];

export const VERB_CARDS: readonly PhraseCard[] = VERB_GROUPS.flatMap((g) => g.cards);
