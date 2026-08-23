import type { CardSkill, DeckId, PhraseCard } from './types';

// Deck phrases de voyage : écriture naturelle (kanji + kana), lecture intégrale
// en kana, romaji Hepburn avec macrons, français, et surtout la note d'usage —
// registre, à qui on le dit, ce qui serait maladroit.
// skill 'production' : je dois savoir le dire · 'recognition' : je dois
// seulement le comprendre quand on me le dit.
// Après tout ajout de kanji : `npm run assets` (la police est sous-ensemblée).

export function phraseCard(
  deckId: DeckId,
  idPrefix: string,
  order: number,
  kanji: string,
  kana: string,
  romaji: string,
  french: string,
  note?: string,
  skill: CardSkill = 'production',
): Omit<PhraseCard, 'scene'> {
  return {
    id: `${idPrefix}:${kana}`,
    deckId,
    kind: 'phrase',
    skill,
    order,
    kanji,
    kana,
    romaji,
    french,
    note,
  };
}

export interface PhraseGroup {
  id: string;
  title: string;
  cards: PhraseCard[];
}

export function scene(
  id: string,
  title: string,
  cards: Omit<PhraseCard, 'scene'>[],
): PhraseGroup {
  return { id, title, cards: cards.map((c) => ({ ...c, scene: title })) };
}

let n = 1000;
const p = (
  kanji: string,
  kana: string,
  romaji: string,
  french: string,
  note?: string,
  skill: CardSkill = 'production',
) => phraseCard('phrases', 'phrase', n++, kanji, kana, romaji, french, note, skill);

export const PHRASE_GROUPS: PhraseGroup[] = [
  scene('politesse-1', 'Politesse — les bases', [
    p('こんにちは', 'こんにちは', 'konnichiwa', 'Bonjour (journée)', 'Passe-partout de ~10 h au soir. Le matin, préférer ohayō gozaimasu.'),
    p('おはようございます', 'おはようございます', 'ohayō gozaimasu', 'Bonjour (matin)', 'Sans « gozaimasu », réservé aux proches.'),
    p('こんばんは', 'こんばんは', 'konbanwa', 'Bonsoir'),
    p('ありがとうございます', 'ありがとうございます', 'arigatō gozaimasu', 'Merci', '« Arigatō » seul est familier — avec un inconnu ou un commerçant, toujours la forme complète.'),
    p('すみません', 'すみません', 'sumimasen', 'Excusez-moi / pardon', 'Le couteau suisse : interpeller quelqu’un, s’excuser, remercier pour un dérangement.'),
    p('お願いします', 'おねがいします', 'onegai shimasu', 'S’il vous plaît', 'Accompagne une demande. Seul, valide poliment ce qu’on te propose.'),
    p('大丈夫です', 'だいじょうぶです', 'daijōbu desu', 'Ça va / pas de souci', 'Sert aussi à refuser poliment : « non merci, ça ira ».'),
    p('分かりました', 'わかりました', 'wakarimashita', 'Compris / d’accord'),
    p('失礼します', 'しつれいします', 'shitsurei shimasu', 'Pardon (d’entrer, de partir)', 'En entrant dans une pièce, en partant, en raccrochant.'),
    p('いらっしゃいませ', 'いらっしゃいませ', 'irasshaimase', 'Bienvenue ! (dit par le staff)', 'On te le lance partout. Aucune réponse attendue — un signe de tête suffit.', 'recognition'),
  ]),
  scene('politesse-2', 'Politesse — aller plus loin', [
    p('いただきます', 'いただきます', 'itadakimasu', 'Bon appétit (avant de manger)', 'Se dit pour soi, mains jointes ou pas. Marque le respect de la nourriture.'),
    p('ごちそうさまでした', 'ごちそうさまでした', 'gochisōsama deshita', 'Merci pour le repas', 'En sortant du restaurant, au staff. Très apprécié.'),
    p('結構です', 'けっこうです', 'kekkō desu', 'Non merci (ferme)', 'Poli mais net — pour refuser un sac, un prospectus. Un ton doux évite la froideur.'),
    p('どういたしまして', 'どういたしまして', 'dō itashimashite', 'De rien', 'Peu utilisé en vrai ; « iie iie » + sourire est plus naturel.'),
    p('ちょっといいですか', 'ちょっといいですか', 'chotto ii desu ka', 'Je peux vous déranger ?', 'Pour aborder quelqu’un avant une question.'),
    p('助かりました', 'たすかりました', 'tasukarimashita', 'Vous m’avez sauvé, merci', 'Après une aide réelle — plus chaleureux qu’un simple merci.'),
    p('ごめんなさい', 'ごめんなさい', 'gomen nasai', 'Pardon (excuses)', 'Excuse personnelle. Pour les petites gênes du quotidien, sumimasen suffit.'),
    p('お邪魔します', 'おじゃまします', 'ojama shimasu', 'Pardon de déranger (en entrant)', 'En entrant chez quelqu’un — littéralement « je vous dérange ».'),
    p('お世話になりました', 'おせわになりました', 'osewa ni narimashita', 'Merci pour tout', 'En quittant un ryokan, un hôte — remercie la prise en charge globale.'),
    p('気をつけて', 'きをつけて', 'ki o tsukete', 'Prenez soin de vous / bonne route', 'S’adresse à celui qui part. Si on te le dit, réponds « hai, arigatō gozaimasu » — ne le renvoie que si l’autre part aussi.'),
  ]),
  scene('survie', 'Survie — se comprendre', [
    p('日本語が少ししか話せません', 'にほんごがすこししかはなせません', 'nihongo ga sukoshi shika hanasemasen', 'Je parle très peu japonais', 'Dit d’emblée, il déclenche patience et bienveillance.'),
    p('英語が話せますか', 'えいごがはなせますか', 'eigo ga hanasemasu ka', 'Parlez-vous anglais ?'),
    p('ゆっくりお願いします', 'ゆっくりおねがいします', 'yukkuri onegai shimasu', 'Plus lentement, s’il vous plaît'),
    p('もう一度お願いします', 'もういちどおねがいします', 'mō ichido onegai shimasu', 'Encore une fois, s’il vous plaît'),
    p('これは何ですか', 'これはなんですか', 'kore wa nan desu ka', 'Qu’est-ce que c’est ?', 'kore = ceci (près de moi), sore = cela (près de toi), are = là-bas.'),
    p('分かりません', 'わかりません', 'wakarimasen', 'Je ne comprends pas'),
    p('書いてもらえますか', 'かいてもらえますか', 'kaite moraemasu ka', 'Pouvez-vous l’écrire ?', 'Très efficace pour les noms de lieux et les prix.'),
    p('写真を撮ってもいいですか', 'しゃしんをとってもいいですか', 'shashin o totte mo ii desu ka', 'Je peux prendre une photo ?', 'Toujours demander dans les temples, boutiques, et pour les gens.'),
    p('写真を撮ってもらえますか', 'しゃしんをとってもらえますか', 'shashin o totte moraemasu ka', 'Pouvez-vous nous prendre en photo ?'),
    p('少々お待ちください', 'しょうしょうおまちください', 'shōshō omachi kudasai', 'Un instant, s’il vous plaît (dit par le staff)', 'Tu l’entendras beaucoup — inutile de répondre, attends simplement.', 'recognition'),
  ]),
  scene('restaurant-1', 'Restaurant — commander', [
    p('二人です', 'ふたりです', 'futari desu', 'Nous sommes deux', 'Réponse à « nanmei-sama ? ». hitori = seul, sannin = trois. Deux doigts levés marchent aussi.'),
    p('メニューをお願いします', 'メニューをおねがいします', 'menyū o onegai shimasu', 'Le menu, s’il vous plaît'),
    p('おすすめは何ですか', 'おすすめはなんですか', 'osusume wa nan desu ka', 'Que recommandez-vous ?', 'Question appréciée — accepte la réponse avec enthousiasme.'),
    p('これをください', 'これをください', 'kore o kudasai', 'Ça, s’il vous plaît', 'Pointer la carte ou la vitrine marche partout. Zéro honte.'),
    p('とりあえずビールをください', 'とりあえずビールをください', 'toriaezu bīru o kudasai', 'Une bière pour commencer', 'Le rituel d’izakaya — « toriaezu » = « pour commencer ».'),
    p('お水をください', 'おみずをください', 'omizu o kudasai', 'De l’eau, s’il vous plaît', 'L’eau est gratuite et souvent servie d’office (o-hiya).'),
    p('注文お願いします', 'ちゅうもんおねがいします', 'chūmon onegai shimasu', 'Je voudrais commander', 'Pour appeler le serveur — sinon « sumimasen ! » sonore, tout à fait normal ici.'),
    p('お会計お願いします', 'おかいけいおねがいします', 'okaikei onegai shimasu', 'L’addition, s’il vous plaît', 'On paie souvent à la caisse en sortant, ticket en main.'),
    p('別々にできますか', 'べつべつにできますか', 'betsubetsu ni dekimasu ka', 'Peut-on payer séparément ?'),
    p('おいしいです', 'おいしいです', 'oishii desu', 'C’est délicieux', 'Dit au staff, fait toujours plaisir. Passé : oishikatta desu.'),
  ]),
  scene('restaurant-2', 'Restaurant — précisions et régimes', [
    p('英語のメニューはありますか', 'えいごのメニューはありますか', 'eigo no menyū wa arimasu ka', 'Avez-vous un menu en anglais ?'),
    p('アレルギーがあります', 'アレルギーがあります', 'arerugī ga arimasu', 'J’ai une allergie', 'Fais précéder du nom de l’allergène : nattsu arerugī ga arimasu — allergie aux fruits à coque.'),
    p('肉は食べません', 'にくはたべません', 'niku wa tabemasen', 'Je ne mange pas de viande', 'Le は contrastif marque la restriction. Végétarien reste flou au Japon : le dashi (bouillon) contient souvent du poisson.'),
    p('これは何の肉ですか', 'これはなんのにくですか', 'kore wa nan no niku desu ka', 'C’est quelle viande ?'),
    p('辛いですか', 'からいですか', 'karai desu ka', 'C’est épicé ?'),
    p('卵抜きでお願いします', 'たまごぬきでおねがいします', 'tamago nuki de onegai shimasu', 'Sans œuf, s’il vous plaît', '« 〜nuki de » = sans 〜. Marche pour tout ingrédient.'),
    p('持ち帰りできますか', 'もちかえりできますか', 'mochikaeri dekimasu ka', 'C’est possible à emporter ?', 'Au comptoir on te demandera : « tennai de ? » (sur place ?) « omochikaeri ? » (à emporter ?).'),
    p('おかわりをください', 'おかわりをください', 'okawari o kudasai', 'La même chose, encore une fois', 'Resservir riz, thé, bière — très courant.'),
    p('お手洗いはどこですか', 'おてあらいはどこですか', 'otearai wa doko desu ka', 'Où sont les toilettes ?', 'Plus élégant que « toire ». Compris partout.'),
  ]),
  scene('konbini', 'Konbini et courses', [
    p('袋をお願いします', 'ふくろをおねがいします', 'fukuro o onegai shimasu', 'Un sac, s’il vous plaît', 'Les sacs sont payants (~5 ¥). On te demandera « fukuro wa ? ».'),
    p('袋はいりません', 'ふくろはいりません', 'fukuro wa irimasen', 'Pas besoin de sac'),
    p('温めてください', 'あたためてください', 'atatamete kudasai', 'Réchauffez-le, s’il vous plaît', 'Pour les bentō. Souvent on te le propose : « atatamemasu ka ? » — réponds « hai ».'),
    p('箸をください', 'はしをください', 'hashi o kudasai', 'Des baguettes, s’il vous plaît', 'Souvent mises d’office ; spoon = supūn, fourchette = fōku.'),
    p('カードでいいですか', 'カードでいいですか', 'kādo de ii desu ka', 'Je peux payer par carte ?', 'Le sans-contact (Suica comprise) passe presque partout en ville.'),
    p('現金だけですか', 'げんきんだけですか', 'genkin dake desu ka', 'Espèces seulement ?', 'Encore fréquent dans les petits restaurants et temples.'),
    p('いくらですか', 'いくらですか', 'ikura desu ka', 'Combien ça coûte ?'),
    p('ポイントカードはお持ちですか', 'ポイントカードはおもちですか', 'pointo kādo wa omochi desu ka', 'Avez-vous la carte de fidélité ? (dit par le staff)', 'Question systématique en caisse. Réponse simple : « nai desu » ou daijōbu desu.', 'recognition'),
    p('トイレを借りてもいいですか', 'トイレをかりてもいいですか', 'toire o karite mo ii desu ka', 'Puis-je utiliser les toilettes ?', 'Littéralement « emprunter » — la formule consacrée.'),
    p('レシートはいりません', 'レシートはいりません', 'reshīto wa irimasen', 'Pas besoin du ticket'),
  ]),
  scene('train', 'Train et métro', [
    p('駅はどこですか', 'えきはどこですか', 'eki wa doko desu ka', 'Où est la gare ?'),
    p('切符売り場はどこですか', 'きっぷうりばはどこですか', 'kippu uriba wa doko desu ka', 'Où est la billetterie ?'),
    p('この電車は新宿に行きますか', 'このでんしゃはしんじゅくにいきますか', 'kono densha wa shinjuku ni ikimasu ka', 'Ce train va-t-il à Shinjuku ?', 'Remplace Shinjuku par ta destination. Réponse fréquente : ikimasen ! (il n’y va pas).'),
    p('次は何駅ですか', 'つぎはなんえきですか', 'tsugi wa nan eki desu ka', 'Quelle est la prochaine station ?'),
    p('乗り換えはどこですか', 'のりかえはどこですか', 'norikae wa doko desu ka', 'Où est la correspondance ?'),
    p('何番線ですか', 'なんばんせんですか', 'nanbansen desu ka', 'Quel quai / quelle voie ?'),
    p('終電は何時ですか', 'しゅうでんはなんじですか', 'shūden wa nanji desu ka', 'À quelle heure est le dernier train ?', 'Crucial : pas de métro la nuit, et le taxi coûte très cher.'),
    p('チャージをお願いします', 'チャージをおねがいします', 'chāji o onegai shimasu', 'Une recharge (carte IC), s’il vous plaît', 'Pour recharger une Suica/Pasmo au guichet — les bornes ont un mode anglais.'),
    p('指定席ですか', 'していせきですか', 'shiteiseki desu ka', 'C’est une place réservée ?', 'shiteiseki = réservée, jiyūseki = libre. Important dans le shinkansen.'),
    p('ここは空いていますか', 'ここはあいていますか', 'koko wa aite imasu ka', 'Cette place est-elle libre ?'),
  ]),
  scene('hotel', 'Hôtel et ryokan', [
    p('チェックインをお願いします', 'チェックインをおねがいします', 'chekkuin o onegai shimasu', 'Le check-in, s’il vous plaît'),
    p('予約しています', 'よやくしています', 'yoyaku shite imasu', 'J’ai une réservation', 'Ajoute ton nom : « [nom] no namae de yoyaku shite imasu ».'),
    p('荷物を預かってもらえますか', 'にもつをあずかってもらえますか', 'nimotsu o azukatte moraemasu ka', 'Pouvez-vous garder mes bagages ?', 'Standard avant le check-in ou après le check-out.'),
    p('チェックアウトは何時ですか', 'チェックアウトはなんじですか', 'chekkuauto wa nanji desu ka', 'Le check-out est à quelle heure ?'),
    p('朝ごはんは何時ですか', 'あさごはんはなんじですか', 'asagohan wa nanji desu ka', 'Le petit-déjeuner est à quelle heure ?'),
    p('お風呂は何時からですか', 'おふろはなんじからですか', 'ofuro wa nanji kara desu ka', 'Le bain ouvre à quelle heure ?', 'En ryokan : le grand bain (o-furo / onsen) a des horaires, parfois alternés hommes/femmes.'),
    p('ワイファイのパスワードは何ですか', 'ワイファイのパスワードはなんですか', 'waifai no pasuwādo wa nan desu ka', 'Quel est le mot de passe wifi ?'),
    p('タオルをもう一枚もらえますか', 'タオルをもういちまいもらえますか', 'taoru o mō ichimai moraemasu ka', 'Une serviette de plus, s’il vous plaît', '« mō ichimai » = une de plus (objets plats). Pour un objet quelconque : mō hitotsu.'),
    p('鍵を部屋に忘れました', 'かぎをへやにわすれました', 'kagi o heya ni wasuremashita', 'J’ai oublié la clé dans la chambre'),
    p('タクシーを呼んでもらえますか', 'タクシーをよんでもらえますか', 'takushī o yonde moraemasu ka', 'Pouvez-vous appeler un taxi ?'),
  ]),
  scene('boutique', 'Boutique et achats', [
    p('見ているだけです', 'みているだけです', 'mite iru dake desu', 'Je regarde seulement', 'Réponse tout-terrain au staff qui t’aborde. Poli et efficace.'),
    p('試着してもいいですか', 'しちゃくしてもいいですか', 'shichaku shite mo ii desu ka', 'Puis-je l’essayer ?', 'En cabine, on retire ses chaussures ; un voile pour le visage est parfois fourni.'),
    p('他の色はありますか', 'ほかのいろはありますか', 'hoka no iro wa arimasu ka', 'Vous l’avez dans une autre couleur ?'),
    p('もう少し大きいのはありますか', 'もうすこしおおきいのはありますか', 'mō sukoshi ōkii no wa arimasu ka', 'Un peu plus grand, vous avez ?', 'Plus petit : chiisai. Les tailles japonaises taillent petit.'),
    p('免税できますか', 'めんぜいできますか', 'menzei dekimasu ka', 'La détaxe est-elle possible ?', 'Passeport obligatoire, minimum d’achat (~5000 ¥) dans les boutiques « Tax-Free ».'),
    p('プレゼント用に包んでもらえますか', 'プレゼントようにつつんでもらえますか', 'purezentoyō ni tsutsunde moraemasu ka', 'Pouvez-vous faire un paquet cadeau ?', 'Service quasi systématique et magnifique — n’hésite pas.'),
    p('これと同じものはありますか', 'これとおなじものはありますか', 'kore to onaji mono wa arimasu ka', 'Avez-vous le même que celui-ci ?', 'Utile avec une photo sur ton téléphone.'),
    p('また来ます', 'またきます', 'mata kimasu', 'Je reviendrai', 'La sortie polie quand tu n’achètes pas.'),
  ]),
  scene('chemin', 'Demander son chemin', [
    p('地下鉄の入り口はどこですか', 'ちかてつのいりぐちはどこですか', 'chikatetsu no iriguchi wa doko desu ka', 'Où est l’entrée du métro ?', 'iriguchi = entrée, deguchi = sortie. Les sorties sont numérotées.'),
    p('ここはどこですか', 'ここはどこですか', 'koko wa doko desu ka', 'Où sommes-nous ?', 'Avec la carte du téléphone tendue, marche à tous les coups.'),
    p('道に迷いました', 'みちにまよいました', 'michi ni mayoimashita', 'Je me suis perdu'),
    p('歩いて行けますか', 'あるいていけますか', 'aruite ikemasu ka', 'On peut y aller à pied ?'),
    p('どのくらいかかりますか', 'どのくらいかかりますか', 'dono kurai kakarimasu ka', 'Ça prend combien de temps ?'),
    p('右・左・まっすぐ', 'みぎ・ひだり・まっすぐ', 'migi hidari massugu', 'droite · gauche · tout droit', 'À comprendre dans les réponses ! Aussi : shingō = feu, kado = coin de rue.', 'recognition'),
    p('近くにコンビニはありますか', 'ちかくにコンビニはありますか', 'chikaku ni konbini wa arimasu ka', 'Y a-t-il un konbini près d’ici ?', '« chikaku ni 〜 wa arimasu ka » marche pour tout : ATM, pharmacie, gare…'),
    p('連れて行ってもらえますか', 'つれていってもらえますか', 'tsurete itte moraemasu ka', 'Pouvez-vous m’y emmener ?', 'Souvent inutile de le demander : beaucoup de gens t’accompagnent spontanément.'),
  ]),
  scene('urgences', 'Santé et urgences', [
    p('助けてください', 'たすけてください', 'tasukete kudasai', 'Aidez-moi !', 'Urgence réelle uniquement — c’est un appel à l’aide fort.'),
    p('救急車を呼んでください', 'きゅうきゅうしゃをよんでください', 'kyūkyūsha o yonde kudasai', 'Appelez une ambulance !', 'Numéro d’urgence : 119 (pompiers/ambulance), 110 (police).'),
    p('警察を呼んでください', 'けいさつをよんでください', 'keisatsu o yonde kudasai', 'Appelez la police !', 'Le kōban (poste de police de quartier) aide aussi pour… retrouver son chemin.'),
    p('病院はどこですか', 'びょういんはどこですか', 'byōin wa doko desu ka', 'Où est l’hôpital ?'),
    p('薬屋はどこですか', 'くすりやはどこですか', 'kusuriya wa doko desu ka', 'Où y a-t-il une pharmacie ?', 'Aussi : yakkyoku. Les drugstores (Matsukiyo…) couvrent l’essentiel.'),
    p('お腹が痛いです', 'おなかがいたいです', 'onaka ga itai desu', 'J’ai mal au ventre', 'atama = tête, ha = dent, nodo = gorge. « [X] ga itai desu ».'),
    p('熱があります', 'ねつがあります', 'netsu ga arimasu', 'J’ai de la fièvre'),
    p('パスポートをなくしました', 'パスポートをなくしました', 'pasupōto o nakushimashita', 'J’ai perdu mon passeport', 'saifu = portefeuille, keitai = téléphone. Direction le kōban le plus proche.'),
  ]),
  scene('smalltalk', 'Small talk', [
    p('はじめまして', 'はじめまして', 'hajimemashite', 'Enchanté', 'Première rencontre uniquement. S’enchaîne avec yoroshiku onegai shimasu.'),
    p('どうぞよろしくお願いします', 'どうぞよろしくおねがいします', 'dōzo yoroshiku onegai shimasu', 'Ravi de faire votre connaissance', 'Intraduisible et indispensable — clôt les présentations.'),
    p('フランスから来ました', 'フランスからきました', 'furansu kara kimashita', 'Je viens de France', 'Réaction quasi garantie : « oo, furansu ! ». Sourire et confirmer.'),
    p('日本は初めてです', 'にほんははじめてです', 'nihon wa hajimete desu', 'C’est ma première fois au Japon'),
    p('旅行で来ています', 'りょこうできています', 'ryokō de kite imasu', 'Je suis ici en voyage'),
    p('とてもきれいですね', 'とてもきれいですね', 'totemo kirei desu ne', 'C’est très beau, n’est-ce pas', 'Le « ne » final cherche l’assentiment — parfait pour lancer un échange.'),
    p('お名前は何ですか', 'おなまえはなんですか', 'onamae wa nan desu ka', 'Comment vous appelez-vous ?'),
    p('楽しかったです', 'たのしかったです', 'tanoshikatta desu', 'C’était agréable, je me suis bien amusé', 'Adjectif au passé : tanoshii → tanoshikatta. « Très » : totemo tanoshikatta desu.'),
  ]),
];

export const PHRASE_CARDS: readonly PhraseCard[] = PHRASE_GROUPS.flatMap((g) => g.cards);
