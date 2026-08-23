import type { CardSkill, PhraseCard } from './types';

// Deck phrases de voyage : japonais en kana uniquement (la police embarquée
// couvre les kana), romaji Hepburn avec macrons, français, et surtout la
// note d'usage — registre, à qui on le dit, ce qui serait maladroit.
// skill 'production' : je dois savoir le dire · 'recognition' : je dois
// seulement le comprendre quand on me le dit.

let order = 1000;

function p(
  kana: string,
  romaji: string,
  french: string,
  note?: string,
  skill: CardSkill = 'production',
): Omit<PhraseCard, 'scene'> {
  return {
    id: `phrase:${kana}`,
    deckId: 'phrases',
    kind: 'phrase',
    skill,
    order: order++,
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

function scene(id: string, title: string, cards: Omit<PhraseCard, 'scene'>[]): PhraseGroup {
  return { id, title, cards: cards.map((c) => ({ ...c, scene: title })) };
}

export const PHRASE_GROUPS: PhraseGroup[] = [
  scene('politesse-1', 'Politesse — les bases', [
    p('こんにちは', 'konnichiwa', 'Bonjour (journée)', 'Passe-partout de ~10 h au soir. Le matin, préférer ohayō gozaimasu.'),
    p('おはようございます', 'ohayō gozaimasu', 'Bonjour (matin)', 'Sans « gozaimasu », réservé aux proches.'),
    p('こんばんは', 'konbanwa', 'Bonsoir'),
    p('ありがとうございます', 'arigatō gozaimasu', 'Merci', '« Arigatō » seul est familier — avec un inconnu ou un commerçant, toujours la forme complète.'),
    p('すみません', 'sumimasen', 'Excusez-moi / pardon', 'Le couteau suisse : interpeller quelqu’un, s’excuser, remercier pour un dérangement.'),
    p('おねがいします', 'onegai shimasu', 'S’il vous plaît', 'Accompagne une demande. Seul, valide poliment ce qu’on te propose.'),
    p('だいじょうぶです', 'daijōbu desu', 'Ça va / pas de souci', 'Sert aussi à refuser poliment : « non merci, ça ira ».'),
    p('わかりました', 'wakarimashita', 'Compris / d’accord'),
    p('しつれいします', 'shitsurei shimasu', 'Pardon (d’entrer, de partir)', 'En entrant dans une pièce, en partant, en raccrochant.'),
    p('いらっしゃいませ', 'irasshaimase', 'Bienvenue ! (dit par le staff)', 'On te le lance partout. Aucune réponse attendue — un signe de tête suffit.', 'recognition'),
  ]),
  scene('politesse-2', 'Politesse — aller plus loin', [
    p('いただきます', 'itadakimasu', 'Bon appétit (avant de manger)', 'Se dit pour soi, mains jointes ou pas. Marque le respect de la nourriture.'),
    p('ごちそうさまでした', 'gochisōsama deshita', 'Merci pour le repas', 'En sortant du restaurant, au staff. Très apprécié.'),
    p('けっこうです', 'kekkō desu', 'Non merci (ferme)', 'Poli mais net — pour refuser un sac, un prospectus. Un ton doux évite la froideur.'),
    p('どういたしまして', 'dō itashimashite', 'De rien', 'Peu utilisé en vrai ; « iie iie » + sourire est plus naturel.'),
    p('ちょっといいですか', 'chotto ii desu ka', 'Je peux vous déranger ?', 'Pour aborder quelqu’un avant une question.'),
    p('たすかりました', 'tasukarimashita', 'Vous m’avez sauvé, merci', 'Après une aide réelle — plus chaleureux qu’un simple merci.'),
    p('ごめんなさい', 'gomen nasai', 'Pardon (excuses)', 'Excuse personnelle. Pour les petites gênes du quotidien, sumimasen suffit.'),
    p('おじゃまします', 'ojama shimasu', 'Pardon de déranger (en entrant)', 'En entrant chez quelqu’un — littéralement « je vous dérange ».'),
    p('おせわになりました', 'osewa ni narimashita', 'Merci pour tout', 'En quittant un ryokan, un hôte — remercie la prise en charge globale.'),
    p('きをつけて', 'ki o tsukete', 'Prenez soin de vous / bonne route', 'Souvent dit en te saluant au départ. Tu peux le rendre tel quel.'),
  ]),
  scene('survie', 'Survie — se comprendre', [
    p('にほんごがすこししかはなせません', 'nihongo ga sukoshi shika hanasemasen', 'Je parle très peu japonais', 'Dit d’emblée, il déclenche patience et bienveillance.'),
    p('えいごがはなせますか', 'eigo ga hanasemasu ka', 'Parlez-vous anglais ?'),
    p('ゆっくりおねがいします', 'yukkuri onegai shimasu', 'Plus lentement, s’il vous plaît'),
    p('もういちどおねがいします', 'mō ichido onegai shimasu', 'Encore une fois, s’il vous plaît'),
    p('これはなんですか', 'kore wa nan desu ka', 'Qu’est-ce que c’est ?', 'kore = ceci (près de moi), sore = cela (près de toi), are = là-bas.'),
    p('わかりません', 'wakarimasen', 'Je ne comprends pas'),
    p('かいてもらえますか', 'kaite moraemasu ka', 'Pouvez-vous l’écrire ?', 'Très efficace pour les noms de lieux et les prix.'),
    p('しゃしんをとってもいいですか', 'shashin o totte mo ii desu ka', 'Je peux prendre une photo ?', 'Toujours demander dans les temples, boutiques, et pour les gens.'),
    p('しゃしんをとってもらえますか', 'shashin o totte moraemasu ka', 'Pouvez-vous nous prendre en photo ?'),
    p('しょうしょうおまちください', 'shōshō omachi kudasai', 'Un instant, s’il vous plaît (dit par le staff)', 'Tu l’entendras beaucoup — inutile de répondre, attends simplement.', 'recognition'),
  ]),
  scene('restaurant-1', 'Restaurant — commander', [
    p('ふたりです', 'futari desu', 'Nous sommes deux', 'Réponse à « nanmei-sama ? ». hitori = seul, sannin = trois. Deux doigts levés marchent aussi.'),
    p('メニューをおねがいします', 'menyū o onegai shimasu', 'Le menu, s’il vous plaît'),
    p('おすすめはなんですか', 'osusume wa nan desu ka', 'Que recommandez-vous ?', 'Question appréciée — accepte la réponse avec enthousiasme.'),
    p('これをください', 'kore o kudasai', 'Ça, s’il vous plaît', 'Pointer la carte ou la vitrine marche partout. Zéro honte.'),
    p('とりあえずビールをください', 'toriaezu bīru o kudasai', 'Une bière pour commencer', 'Le rituel d’izakaya — « toriaezu » = « pour commencer ».'),
    p('おみずをください', 'omizu o kudasai', 'De l’eau, s’il vous plaît', 'L’eau est gratuite et souvent servie d’office (o-hiya).'),
    p('ちゅうもんおねがいします', 'chūmon onegai shimasu', 'Je voudrais commander', 'Pour appeler le serveur — sinon « sumimasen ! » sonore, tout à fait normal ici.'),
    p('おかいけいおねがいします', 'okaikei onegai shimasu', 'L’addition, s’il vous plaît', 'On paie souvent à la caisse en sortant, ticket en main.'),
    p('べつべつにできますか', 'betsubetsu ni dekimasu ka', 'Peut-on payer séparément ?'),
    p('おいしいです', 'oishii desu', 'C’est délicieux', 'Dit au staff, fait toujours plaisir. Passé : oishikatta desu.'),
  ]),
  scene('restaurant-2', 'Restaurant — précisions et régimes', [
    p('えいごのメニューはありますか', 'eigo no menyū wa arimasu ka', 'Avez-vous un menu en anglais ?'),
    p('アレルギーがあります', 'arerugī ga arimasu', 'J’ai une allergie', 'Précède du mot : « nattsu arerugī ga arimasu » (noix).'),
    p('にくをたべません', 'niku o tabemasen', 'Je ne mange pas de viande', 'Végétarien reste flou au Japon : le dashi (bouillon) contient souvent du poisson.'),
    p('これはなんのにくですか', 'kore wa nan no niku desu ka', 'C’est quelle viande ?'),
    p('からいですか', 'karai desu ka', 'C’est épicé ?'),
    p('たまごぬきでおねがいします', 'tamago nuki de onegai shimasu', 'Sans œuf, s’il vous plaît', '« 〜nuki de » = sans 〜. Marche pour tout ingrédient.'),
    p('もちかえりできますか', 'mochikaeri dekimasu ka', 'C’est possible à emporter ?', 'Au comptoir on te demandera : « tennai de ? » (sur place ?) « omochikaeri ? » (à emporter ?).'),
    p('おかわりをください', 'okawari o kudasai', 'La même chose, encore une fois', 'Resservir riz, thé, bière — très courant.'),
    p('おてあらいはどこですか', 'otearai wa doko desu ka', 'Où sont les toilettes ?', 'Plus élégant que « toire ». Compris partout.'),
  ]),
  scene('konbini', 'Konbini et courses', [
    p('ふくろをおねがいします', 'fukuro o onegai shimasu', 'Un sac, s’il vous plaît', 'Les sacs sont payants (~5 ¥). On te demandera « fukuro wa ? ».'),
    p('ふくろはいりません', 'fukuro wa irimasen', 'Pas besoin de sac'),
    p('あたためてください', 'atatamete kudasai', 'Réchauffez-le, s’il vous plaît', 'Pour les bentō. Souvent on te le propose : « atatamemasu ka ? » — réponds « hai ».'),
    p('はしをください', 'hashi o kudasai', 'Des baguettes, s’il vous plaît', 'Souvent mises d’office ; spoon = supūn, fourchette = fōku.'),
    p('カードでいいですか', 'kādo de ii desu ka', 'Je peux payer par carte ?', 'Le sans-contact (Suica comprise) passe presque partout en ville.'),
    p('げんきんだけですか', 'genkin dake desu ka', 'Espèces seulement ?', 'Encore fréquent dans les petits restaurants et temples.'),
    p('いくらですか', 'ikura desu ka', 'Combien ça coûte ?'),
    p('ポイントカードはおもちですか', 'pointo kādo wa omochi desu ka', 'Avez-vous la carte de fidélité ? (dit par le staff)', 'Question systématique en caisse. Réponse simple : « nai desu » ou daijōbu desu.', 'recognition'),
    p('トイレをかりてもいいですか', 'toire o karite mo ii desu ka', 'Puis-je utiliser les toilettes ?', 'Littéralement « emprunter » — la formule consacrée.'),
    p('レシートはいりません', 'reshīto wa irimasen', 'Pas besoin du ticket'),
  ]),
  scene('train', 'Train et métro', [
    p('えきはどこですか', 'eki wa doko desu ka', 'Où est la gare ?'),
    p('きっぷうりばはどこですか', 'kippu uriba wa doko desu ka', 'Où est la billetterie ?'),
    p('このでんしゃはしんじゅくにいきますか', 'kono densha wa shinjuku ni ikimasu ka', 'Ce train va-t-il à Shinjuku ?', 'Remplace Shinjuku par ta destination. Réponse fréquente : ikimasen ! (il n’y va pas).'),
    p('つぎはなんえきですか', 'tsugi wa nan eki desu ka', 'Quelle est la prochaine station ?'),
    p('のりかえはどこですか', 'norikae wa doko desu ka', 'Où est la correspondance ?'),
    p('なんばんせんですか', 'nanbansen desu ka', 'Quel quai / quelle voie ?'),
    p('しゅうでんはなんじですか', 'shūden wa nanji desu ka', 'À quelle heure est le dernier train ?', 'Crucial : pas de métro la nuit, et le taxi coûte très cher.'),
    p('チャージをおねがいします', 'chāji o onegai shimasu', 'Une recharge (carte IC), s’il vous plaît', 'Pour recharger une Suica/Pasmo au guichet — les bornes ont un mode anglais.'),
    p('していせきですか', 'shiteiseki desu ka', 'C’est une place réservée ?', 'shiteiseki = réservée, jiyūseki = libre. Important dans le shinkansen.'),
    p('ここはあいていますか', 'koko wa aite imasu ka', 'Cette place est-elle libre ?'),
  ]),
  scene('hotel', 'Hôtel et ryokan', [
    p('チェックインをおねがいします', 'chekkuin o onegai shimasu', 'Le check-in, s’il vous plaît'),
    p('よやくしています', 'yoyaku shite imasu', 'J’ai une réservation', 'Ajoute ton nom : « [nom] no namae de yoyaku shite imasu ».'),
    p('にもつをあずかってもらえますか', 'nimotsu o azukatte moraemasu ka', 'Pouvez-vous garder mes bagages ?', 'Standard avant le check-in ou après le check-out.'),
    p('チェックアウトはなんじですか', 'chekkuauto wa nanji desu ka', 'Le check-out est à quelle heure ?'),
    p('あさごはんはなんじですか', 'asagohan wa nanji desu ka', 'Le petit-déjeuner est à quelle heure ?'),
    p('おふろはなんじからですか', 'ofuro wa nanji kara desu ka', 'Le bain ouvre à quelle heure ?', 'En ryokan : le grand bain (o-furo / onsen) a des horaires, parfois alternés hommes/femmes.'),
    p('ワイファイのパスワードはなんですか', 'waifai no pasuwādo wa nan desu ka', 'Quel est le mot de passe wifi ?'),
    p('タオルをもういちまいもらえますか', 'taoru o mō ichimai moraemasu ka', 'Une serviette de plus, s’il vous plaît', '« mō ichimai » = une de plus (objets plats). Pour un objet quelconque : mō hitotsu.'),
    p('かぎをへやにわすれました', 'kagi o heya ni wasuremashita', 'J’ai oublié la clé dans la chambre'),
    p('タクシーをよんでもらえますか', 'takushī o yonde moraemasu ka', 'Pouvez-vous appeler un taxi ?'),
  ]),
  scene('boutique', 'Boutique et achats', [
    p('みているだけです', 'mite iru dake desu', 'Je regarde seulement', 'Réponse tout-terrain au staff qui t’aborde. Poli et efficace.'),
    p('しちゃくしてもいいですか', 'shichaku shite mo ii desu ka', 'Puis-je l’essayer ?', 'En cabine, on retire ses chaussures ; un voile pour le visage est parfois fourni.'),
    p('ほかのいろはありますか', 'hoka no iro wa arimasu ka', 'Vous l’avez dans une autre couleur ?'),
    p('もうすこしおおきいのはありますか', 'mō sukoshi ōkii no wa arimasu ka', 'Un peu plus grand, vous avez ?', 'Plus petit : chiisai. Les tailles japonaises taillent petit.'),
    p('めんぜいできますか', 'menzei dekimasu ka', 'La détaxe est-elle possible ?', 'Passeport obligatoire, minimum d’achat (~5000 ¥) dans les boutiques « Tax-Free ».'),
    p('プレゼントようにつつんでもらえますか', 'purezentoyō ni tsutsunde moraemasu ka', 'Pouvez-vous faire un paquet cadeau ?', 'Service quasi systématique et magnifique — n’hésite pas.'),
    p('これとおなじものはありますか', 'kore to onaji mono wa arimasu ka', 'Avez-vous le même que celui-ci ?', 'Utile avec une photo sur ton téléphone.'),
    p('またきます', 'mata kimasu', 'Je reviendrai', 'La sortie polie quand tu n’achètes pas.'),
  ]),
  scene('chemin', 'Demander son chemin', [
    p('ちかてつのいりぐちはどこですか', 'chikatetsu no iriguchi wa doko desu ka', 'Où est l’entrée du métro ?', 'iriguchi = entrée, deguchi = sortie. Les sorties sont numérotées.'),
    p('ここはどこですか', 'koko wa doko desu ka', 'Où sommes-nous ?', 'Avec la carte du téléphone tendue, marche à tous les coups.'),
    p('みちにまよいました', 'michi ni mayoimashita', 'Je me suis perdu'),
    p('あるいていけますか', 'aruite ikemasu ka', 'On peut y aller à pied ?'),
    p('どのくらいかかりますか', 'dono kurai kakarimasu ka', 'Ça prend combien de temps ?'),
    p('みぎ・ひだり・まっすぐ', 'migi hidari massugu', 'droite · gauche · tout droit', 'À comprendre dans les réponses ! Aussi : shingō = feu, kado = coin de rue.', 'recognition'),
    p('ちかくにコンビニはありますか', 'chikaku ni konbini wa arimasu ka', 'Y a-t-il un konbini près d’ici ?', '« chikaku ni 〜 wa arimasu ka » marche pour tout : ATM, pharmacie, gare…'),
    p('つれていってもらえますか', 'tsurete itte moraemasu ka', 'Pouvez-vous m’y emmener ?', 'Souvent inutile de le demander : beaucoup de gens t’accompagnent spontanément.'),
  ]),
  scene('urgences', 'Santé et urgences', [
    p('たすけてください', 'tasukete kudasai', 'Aidez-moi !', 'Urgence réelle uniquement — c’est un appel à l’aide fort.'),
    p('きゅうきゅうしゃをよんでください', 'kyūkyūsha o yonde kudasai', 'Appelez une ambulance !', 'Numéro d’urgence : 119 (pompiers/ambulance), 110 (police).'),
    p('けいさつをよんでください', 'keisatsu o yonde kudasai', 'Appelez la police !', 'Le kōban (poste de police de quartier) aide aussi pour… retrouver son chemin.'),
    p('びょういんはどこですか', 'byōin wa doko desu ka', 'Où est l’hôpital ?'),
    p('くすりやはどこですか', 'kusuriya wa doko desu ka', 'Où y a-t-il une pharmacie ?', 'Aussi : yakkyoku. Les drugstores (Matsukiyo…) couvrent l’essentiel.'),
    p('おなかがいたいです', 'onaka ga itai desu', 'J’ai mal au ventre', 'atama = tête, ha = dent, nodo = gorge. « [X] ga itai desu ».'),
    p('ねつがあります', 'netsu ga arimasu', 'J’ai de la fièvre'),
    p('パスポートをなくしました', 'pasupōto o nakushimashita', 'J’ai perdu mon passeport', 'saifu = portefeuille, keitai = téléphone. Direction le kōban le plus proche.'),
  ]),
  scene('smalltalk', 'Small talk', [
    p('はじめまして', 'hajimemashite', 'Enchanté', 'Première rencontre uniquement. S’enchaîne avec yoroshiku onegai shimasu.'),
    p('どうぞよろしくおねがいします', 'dōzo yoroshiku onegai shimasu', 'Ravi de faire votre connaissance', 'Intraduisible et indispensable — clôt les présentations.'),
    p('フランスからきました', 'furansu kara kimashita', 'Je viens de France', 'Réaction quasi garantie : « oo, furansu ! ». Sourire et confirmer.'),
    p('にほんははじめてです', 'nihon wa hajimete desu', 'C’est ma première fois au Japon'),
    p('りょこうできています', 'ryokō de kite imasu', 'Je suis ici en voyage'),
    p('とてもきれいですね', 'totemo kirei desu ne', 'C’est très beau, n’est-ce pas', 'Le « ne » final cherche l’assentiment — parfait pour lancer un échange.'),
    p('おなまえはなんですか', 'onamae wa nan desu ka', 'Comment vous appelez-vous ?'),
    p('たのしかったです', 'tanoshikatta desu', 'C’était très agréable', 'Adjectif au passé : tanoshii → tanoshikatta. Idem oishii → oishikatta.'),
  ]),
];

export const PHRASE_CARDS: readonly PhraseCard[] = PHRASE_GROUPS.flatMap((g) => g.cards);
