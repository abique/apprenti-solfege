# La tour du savoir

Une encyclopédie de la théorie musicale, à lire, à écouter et à essayer. Tout est ouvert dès le départ ; ce sont les réponses qui font **grandir** la tour.

```
                    🏮  le sommet : 8 énigmes, puis la porte
        ┌───────────────────────────────┐
        │ LES TERRASSES                 │  émotions · méditation · transe · musique qui rassemble
        │   ce que la musique nous fait │
        ├───────────────────────────────┤
        │ LES CHEMINS                   │  bourdon · minimalisme · histoire
        │   d'autres façons de voyager  │
        ├───────────────────────────────┤
        │ LES ATELIERS                  │  figures de style · composer
        │   fabriquer de la musique     │
        ├───────────────────────────────┤
        │ LES PIERRES                   │  intervalles · accords · suites d'accords · modes
        │   les notes entre elles       │
        ├───────────────────────────────┤
        │ LES FONDATIONS                │  le son · les mesures · les rythmes
        │   le son et le temps          │
        └───────────────────────────────┘
          16 étages, 79 savoirs, 180 mots
```

## Le chemin d'un enfant

```
  lire, écouter, essayer ──► 2 bonnes réponses ──► une fenêtre s'allume   (+1 ♪)
        (jamais verrouillé)          │
                                     ▼
                     toutes les fenêtres d'un étage ──► la tour grandit de 3 m   (+5 ♪)
                                     │                         │
                                     │                         └─► refait sans erreur : étage doré
                                     ▼
                         16 étages ──► le sommet : 8 énigmes ──► la porte ──► la fête
                                                                              │
                          diplôme à imprimer · visite guidée pour les parents ◄┘
```

- **Rien n'est verrouillé**, sauf les énigmes du sommet, qui demandent d'avoir construit les 16 étages.
- **Rien ne se perd.** Une erreur montre l'explication, propose de relire le savoir, et la question revient plus tard.
- **La tour est à part** : elle ne change ni les niveaux, ni les médailles. Elle donne des ♪ et, à la fin, une tenue.
- **La visite guidée** est la récompense principale : l'enfant devient le guide. À chaque étage, il a une phrase à dire, un extrait à faire écouter et une question à poser à ses parents.
- **La ronde** (dès 5 fenêtres allumées) repose quelques questions déjà réussies, les plus anciennes d'abord : c'est la révision espacée.

## Un savoir

| Partie | Rôle |
|---|---|
| Deux paragraphes | L'idée, avec les mots importants en couleur |
| Une figure | Quand un dessin explique mieux qu'une phrase |
| Des extraits | Chaque idée s'entend ; les notes défilent pendant l'écoute |
| Un labo | Quelque chose à toucher : grille, boucles, harmoniques, battements, roue des quintes… |
| « Pour aller plus loin » | Un peu d'histoire ou de science, pour les plus curieux et les parents |
| Des mots | Ils rejoignent le dictionnaire de la tour |
| Au moins trois questions | Beaucoup sont inventées à chaque fois (intervalles, accords, modes, phrases) |

## Choix de contenu

- Les extraits sont **originaux**, sauf quelques airs anciens du domaine public, toujours nommés (Beethoven, Mozart…).
- Les musiques vivantes et les religions sont citées avec leur peuple ou leur pays, et les airs « à la façon de » sont inventés.
- Sur les émotions, la méditation et la transe : ce que des chercheurs ont observé, sans promesse. Une émotion entendue n'est jamais une « bonne réponse » ; les questions portent sur les recettes (tempo, mode, registre).
- La théorie est celle qu'on enseigne en France (cadence parfaite, demi-cadence, plagale, rompue).

Les faits et leurs sources : [sources.md](sources.md).

## Le code

```
js/tower/index.js      Quartiers, étages, dictionnaire
js/tower/floors/*.js   Le contenu, un fichier par quartier
js/tower/write.js      Boîte à outils pour écrire : mélodies, accords, rythmes, questions
js/tower/questions.js  Types de questions : choix, ordre, clavier, mesure à remplir, paires, plusieurs réponses
js/tower/riddles.js    Les énigmes, la porte et la fanfare
js/tower/state.js      Les règles : fenêtres, étages, dorure, sommet
js/tower/toys.js       Les labos
js/tower/figs.js       Les figures
js/tower/roll.js       Les notes qui défilent pendant un extrait
js/tower/kit.js        Trois sons propres à la tour (charleston, caisse claire, diapason)
js/tower/colima.js     L'escargot gardien, le dessin de la tour et la tenue
js/screens/tower.js    Les écrans ; css/tower.css : leur style
```

**Ajouter un savoir** : un objet de plus dans `savoirs`, dans le fichier du quartier. **Ajouter un étage** : un objet de plus dans le fichier du quartier, son nom court dans `index.js`, et `FLOOR_COUNT` dans `state.js`.

`npm test` vérifie que tout est complet et jouable. Puis, dans un vrai navigateur (Node ≥ 22 et Chrome) :

```
node dev/aventure.mjs tour photos <dossier> [étage|sommet|vues]   photos, sur ordinateur et téléphone
node dev/aventure.mjs tour jouer [étage…|sommet]                   un robot répond, se trompe, recommence, et va jusqu'au bout
node dev/aventure.mjs tour sons [étage…|sommet]                    volume de chaque extrait et de chaque voix
```

Chaque question doit se comprendre **seule** : elles sont tirées au hasard. Et la bonne réponse ne doit pas se reconnaître à sa longueur.
