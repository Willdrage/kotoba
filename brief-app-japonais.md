# Brief — App perso d'apprentissage du japonais

**À copier-coller tel quel dans une nouvelle conversation.** Coupe les sections dont tu ne veux pas : elles sont écrites pour être supprimables indépendamment.

---

## Contexte

Voyage au Japon dans 3 mois. Je savais lire hiragana et katakana il y a quelques années, c'est rouillé. L'objectif est de **parler et comprendre à l'oral dans des situations de voyage**, pas de passer le JLPT. Usage strictement personnel, sur téléphone Android, **30 minutes par jour**.

L'app doit être utilisable une main, debout dans le métro, sans son si besoin.

## Cible technique

**PWA installable, fonctionnant intégralement hors-ligne, sans hébergement.**

Livre un projet Vite + React + TypeScript que je servirai depuis mon PC en local le temps de l'installer sur mon téléphone via « Ajouter à l'écran d'accueil ». Une fois installée, l'app ne doit plus jamais dépendre du réseau ni de mon PC.

**Correction importante sur l'installation** : servir en HTTP sur le réseau local (`npx vite preview --host` puis ouvrir `http://192.168.x.x:4173` sur le téléphone) ne suffit **pas** — Chrome Android exige un *contexte sécurisé* (HTTPS ou `localhost`) pour enregistrer un service worker et proposer l'installation PWA. Deux solutions fiables :

1. **`adb reverse` (recommandé)** : téléphone branché en USB avec le débogage activé, puis `adb reverse tcp:4173 tcp:4173` — le téléphone ouvre `http://localhost:4173`, qui est un contexte sécurisé. Installation et service worker fonctionnent normalement.
2. **Drapeau Chrome** : sur le téléphone, `chrome://flags/#unsafely-treat-insecure-origin-as-secure`, y renseigner `http://192.168.x.x:4173`, relancer Chrome. Aucun câble nécessaire.

Dans les deux cas, ouvrir l'app une fois servie, attendre que le service worker ait fini de précacher (indicateur « prêt hors-ligne » dans l'app), installer, puis vérifier en mode avion avant de couper le PC.

Ce que ça implique et que je veux voir traité explicitement :

- Un manifeste complet (généré sous le nom `manifest.webmanifest`, équivalent au `manifest.json`) : nom, icônes 192 et 512 (+ variante maskable), `display: standalone`, orientation portrait, thème.
- Un **service worker** qui précache la totalité des ressources à l'installation. Aucun appel réseau au démarrage, aucune police distante, aucun CDN — tout est embarqué dans le build.
- Le contenu des decks est compilé dans le bundle, pas chargé à la demande.

Structure : `src/engine` (planification), `src/data` (contenu), `src/ui` (composants), `src/lib` (services). Pas de backend, pas de compte, pas d'analytics.

## Stockage et sauvegarde

IndexedDB via Dexie. **Point critique** : mes données vivent dans le navigateur du téléphone, un effacement des données de Chrome détruit trois mois de progression. Traite ça comme une contrainte de conception, pas comme un avertissement :

- Export JSON complet en un tap, vers le système de partage Android.
- Import avec fusion, pas écrasement.
- **Rappel d'export automatique** tous les 7 jours, avec la date du dernier export visible dans les réglages.
- Appel à `navigator.storage.persist()` au premier lancement pour réduire le risque d'éviction.

## Modèle de données

Journalise les révisions en **événements** plutôt que d'écraser l'état de chaque carte : `{cardId, timestamp, note, tempsDeRéponse, mode}`. L'état de planification se recalcule à partir du journal. Ça permet de changer d'algorithme plus tard sans perdre l'historique, et de produire de vraies statistiques.

Entités : `Card`, `ReviewEvent`, `Deck`, `Settings`, `DaySession`.

## Moteur de répétition espacée

Implémente **FSRS** (pas SM-2) avec les paramètres par défaut publiés. Quatre notes : À revoir / Difficile / Correct / Facile.

- Détection des **leeches** : une carte ratée 6 fois est suspendue et signalée.
- **Plafond quotidien** de nouvelles cartes, calibré pour tenir dans 30 minutes.
- **Mode rattrapage** : si je saute trois jours, étale la dette sur une semaine au lieu de me servir 200 cartes.
- **Prévisionnel** de charge sur 30 jours.

## Le programme, colonne vertébrale de l'app

L'app ne me présente pas un menu, elle me sert **la séance du jour**. Une séance de 30 minutes, découpée en blocs chronométrés, avec une barre de progression dans la séance et la possibilité de mettre en pause.

Structure sur 12 semaines :

| Semaines | Objectif | Répartition d'une séance |
|---|---|---|
| 1–2 | Remise à niveau kana | 20 min kana, 10 min politesse de base |
| 3–6 | Vocabulaire et phrases par scène | 5 min kana d'entretien, 15 min phrases, 10 min écoute active |
| 7–10 | Bascule vers la production orale | 5 min révisions dues, 15 min production, 10 min motifs de phrases |
| 11–12 | Consolidation et mise en situation | 10 min révisions dues, 20 min simulation de conversation |

La répartition doit s'ajuster à la réalité : si j'ai 40 cartes dues, les révisions passent avant le nouveau contenu. Le programme est un cadre, pas un rail.

Affiche un compte à rebours jusqu'au départ et l'avancement par scène. C'est le seul élément un peu anxiogène que je veux voir.

## Contenu

Trois decks, à écrire toi-même intégralement — c'est le cœur de l'app et j'attends de la qualité, pas des listes génériques.

**1. Kana.** Hiragana et katakana. Reconnaissance en QCM à 4 choix, progressive par familles de sons, avec les pièges classiques regroupés délibérément : シ/ツ, ソ/ン, き/さ, ね/れ/わ, る/ろ. Inclus dakuten, handakuten, yōon et sokuon. Tracé animé (données KanjiVG embarquées) en consultation, pas en exercice.

**2. Phrases de voyage.** 120 à 150 phrases, classées par scène : politesse et formules de base, restaurant et izakaya, konbini, train et métro, hôtel et ryokan, boutique, demander son chemin, santé et urgences, small talk. Pour chaque carte : kana, romaji, français, **note d'usage** (registre, à qui on le dit, ce qui serait maladroit). Cette note est ce qui distingue une app utile d'une liste de vocabulaire.

**3. Motifs de phrases.** Une vingtaine de patrons productifs (`〜はどこですか`, `〜をください`, `〜てもいいですか`, `〜がありますか`) avec des emplacements substituables, pour fabriquer mes propres phrases plutôt que réciter.

Marque chaque carte **production** (je dois la sortir) ou **reconnaissance** (je dois seulement la comprendre). Les deux ne méritent pas le même effort.

## Fonctionnalités

**Prononciation.** Web Speech API pour la synthèse en `ja-JP`, avec réglage de vitesse. Sur Android les voix japonaises sont fournies par le système et fonctionnent hors-ligne une fois téléchargées — détecte leur absence au premier lancement et dis-moi quoi installer.

**Reconnaissance vocale.** `SpeechRecognition` en `ja-JP` : je prononce, l'app compare à la cible et signale l'écart. Attention, elle **nécessite le réseau** sur la plupart des Android. Traite-la donc comme une fonctionnalité optionnelle, désactivée proprement hors-ligne, avec un repli par enregistrement et réécoute auto-évaluée qui marche partout.

**Écoute active.** Mode audio seul, sans texte : la phrase est jouée, je réponds de mémoire. C'est ce qui me manquera le plus sur place.

**Simulation de conversation.** Jeu de rôle par scène, scripté en local avec des arbres de dialogue — pas d'appel API, puisque l'app doit tourner hors-ligne. L'interlocuteur puise uniquement dans le vocabulaire des decks déjà travaillés. Correction en français à la fin de l'échange, pas pendant.

**Tableau de bord.** Jours consécutifs, cartes dues, taux de rétention réel, temps de réponse médian, avancement du programme.

## Interface

Une main, pouce droit : les actions de notation en bas de l'écran, toujours au même endroit, cibles d'au moins 48 px. Le contenu de la carte occupe la moitié haute.

Le japonais mérite une vraie typographie — police embarquée dans le build (pas de Google Fonts), rendant correctement les kana à grande taille. Distingue les trois registres à l'écran (kana, romaji, français) par la hiérarchie plutôt que par la couleur seule.

Sur la direction visuelle : évite le look « app de flashcards SaaS ». Cherche quelque chose de plus calme et plus dense, qui supporte une consultation quotidienne pendant trois mois sans lasser. Un seul geste fort, le reste discipliné.

Non négociable : mode sombre, `prefers-reduced-motion` respecté, focus clavier visible, app utilisable sans son.

## Ordre de construction

Livre dans cet ordre, et arrête-toi pour me montrer après chaque étape :

1. Squelette PWA installable et hors-ligne + moteur FSRS + modèle de données + deck kana. Utilisable de bout en bout.
2. Deck phrases complet + synthèse vocale + moteur de séance 30 minutes.
3. Écoute active + tableau de bord + export/import.
4. Reconnaissance vocale et simulation de conversation.

Si tu dois sacrifier quelque chose, sacrifie le point 4 avant le reste.
