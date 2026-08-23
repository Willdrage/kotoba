# ことば (Kotoba) — japonais de voyage

App personnelle d'apprentissage du japonais. PWA **entièrement hors-ligne** : une fois
installée sur le téléphone, elle ne dépend plus jamais du réseau ni du PC.

## Le principe

Un **programme de 26 leçons progressives**, conçu par un agent pédagogue dédié
([.claude/agents/pedagogue-japonais.md](.claude/agents/pedagogue-japonais.md)) :
chaque leçon a un fil conducteur (un objectif de communication), une seule notion
grammaticale nouvelle, des **exposés** avec exemples, du vocabulaire au service de
la notion, et s'ouvre sur un **quiz de révision de la leçon précédente** (généré
automatiquement). Les politesses basiques déjà connues sont hors parcours
(bloc « Rappels » rejouable). S'y ajoutent les deux pistes kana par familles de
sons. On avance à sa guise — aucun plafond quotidien, jamais de « reviens demain ».

Le programme vit dans `src/data/generated/lessons.json` (importé/validé par
`scripts/import-lessons.mjs`) ; les decks de cartes restent la source du contenu
(`src/data/*.ts`), les leçons les référencent par id.

Les phrases s'affichent en **écriture naturelle (kanji) avec la lecture kana dessous**
et le romaji ; la police embarquée est sous-ensemblée sur les kanji réellement utilisés
(`npm run assets` après tout ajout de contenu, un test vérifie la couverture).

En dessous, **FSRS** (implémentation officielle [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs),
paramètres par défaut) planifie l'entretien de la mémoire : un bloc **Révisions**
apparaît en tête quand des cartes arrivent à échéance. Suggéré, jamais imposé.

- QCM sans auto-évaluation : juste → « Correct », faux → « À revoir », un tap.
- Cartes ratées 6 fois (leech) : suspendues et signalées.
- Journal d'**événements** immuables dans IndexedDB (Dexie) — l'état de planification
  se recalcule en rejouant le journal, on peut changer d'algorithme sans rien perdre.
- Tracé animé de chaque kana (données KanjiVG embarquées), en consultation.
- Police japonaise Klee One embarquée (sous-ensemble kana, ~256 Ko par graisse).

## Installation sur le téléphone (Android)

```bash
npm install
npm run build
npm run preview
```

`vite preview --host` sert le build sur le réseau local — mais Chrome Android exige un
**contexte sécurisé** (HTTPS ou `localhost`) pour le service worker et l'installation.
Deux solutions :

1. **`adb reverse` (recommandé)** — téléphone en USB, débogage activé :
   ```bash
   adb reverse tcp:4173 tcp:4173
   ```
   puis ouvrir `http://localhost:4173` sur le téléphone.
2. **Drapeau Chrome** — sur le téléphone : `chrome://flags/#unsafely-treat-insecure-origin-as-secure`,
   y mettre `http://<ip-du-pc>:4173`, relancer Chrome.

Ensuite : ouvrir l'app, attendre le toast « Prête hors-ligne », menu Chrome →
**Ajouter à l'écran d'accueil**, vérifier en mode avion, couper le PC.

Pour mettre à jour plus tard : re-servir depuis le PC, ouvrir l'app, toast
« Mise à jour disponible » → Recharger.

## Développement

```bash
npm run dev        # serveur de dev
npm test           # vitest : intégrité des decks, moteur FSRS, QCM, cohérence kana/romaji
npm run assets     # régénère police sous-ensemble, tracés KanjiVG, icônes (réseau requis)
```

Structure : `src/engine` (FSRS, file, QCM) · `src/data` (contenu compilé + Dexie) ·
`src/ui` (composants) · `src/lib` (dates, rng, romaji, stockage).

Les données vivent dans le navigateur du téléphone : `navigator.storage.persist()`
est demandé au premier lancement ; l'**export JSON** (étape 3) reste la vraie sauvegarde.

## État d'avancement (ordre de construction du brief)

1. ✅ PWA hors-ligne + FSRS + journal d'événements + blocs kana, phrases, verbes, motifs.
2. ⬜ Synthèse vocale (`ja-JP`) + écoute active.
3. ⬜ Tableau de bord + export/import JSON.
4. ⬜ Reconnaissance vocale + simulation de conversation.

## Licences des données embarquées

- Police [Klee One](https://fonts.google.com/specimen/Klee+One) — SIL Open Font License.
- Tracés [KanjiVG](https://kanjivg.tagaini.net/) — CC BY-SA 3.0.
