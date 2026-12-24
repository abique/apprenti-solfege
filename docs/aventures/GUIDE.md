# Écrire une aventure

Une aventure = un voyage en six étapes. Chaque étape fait découvrir **une** idée musicale : un instrument, un rythme, une gamme, une forme. Le moteur (`js/screens/adventure.js`) fait tout le reste.

```
js/adventures/<id>.js          l'histoire : carte, étapes, mélodies, défis      (export default)
js/adventures/kits/<id>.js     le kit : instruments, gammes, bruits, tenue, défi inédit   (registerKit)
dev/robots/<type>.js           le robot qui joue un défi inédit (seulement s'il y en a un)
tests/aventure-<id>.test.js    ce qui est propre à cette aventure
docs/aventures/<id>.md         le plan, et la source de chaque fait
```

L'histoire commence par `import './kits/<id>.js';` : le kit doit être là avant que les mélodies ne soient écrites.
Lire d'abord `js/adventures/egypte.js` (le modèle le plus complet), `inde.js` et `cristal.js` avec leurs kits, `gaule.js`, `score.js`, `challenges.js`, `kit.js`, `js/instruments.js`, `js/ambience.js` et `creatureSVG` dans `js/avatars.js`.

## Le public et le ton

- Deux enfants franco-japonais de 8 et 11 ans. Joyeux, tendre, drôle ; mignon sans faire bébé. Le mystère est permis, la peur et la violence non (pas d'armes, de sang, de combat, ni dans les mots, ni dans les dessins).
- On tutoie. Phrases courtes, mots simples, un mot savant à la fois et expliqué tout de suite. Trois répliques de 1 à 3 phrases par rencontre. `{ami}` = le nom du compagnon (sans accorder d'adjectif avec lui : on ne connaît pas son genre).
- « Do, Ré, Mi » d'abord ; le nom anglais apparaît tout seul en petit sur les pads.
- Apostrophe typographique ’, guillemets « », points de suspension …. Les espaces insécables sont posées toutes seules.
- Le personnage de chaque étape a un petit caractère bien à lui, et une phrase de victoire (`win`) qui répond à son histoire. Une intrigue simple relie les six étapes ; la carte change quand elle est résolue (`.map-before` / `.map-after`).

## La musique d'abord

- Chaque étape : 3 à 5 extraits à écouter (`demos`) qui font **entendre** l'idée, idéalement en comparant (avec / sans), puis un essai libre (`pads`) quand c'est utile, puis un défi qui demande justement cette idée-là. Le défi doit pouvoir être réussi à l'oreille ou en réfléchissant, jamais au hasard.
- Les mélodies doivent être belles : une vraie courbe, des respirations, des questions et des réponses, un accompagnement (bourdon, percussion, contrechant). 8 à 20 secondes par extrait.
- Difficulté : `level` 0, 1, 2. Le niveau 0 est réussi par un enfant de 8 ans qui débute ; le niveau 2 intéresse un enfant de 11 ans.
- La dernière étape est toujours un défi `compose` (l'enfant repart avec sa musique) avec sa propre forme (`shape`) et ses propres phrases.
- Varier : au moins quatre types de défis différents dans l'aventure, dont **un défi inédit** qui n'existe que là, s'il est simple à comprendre sans explication et vraiment lié au thème.
- Un défi inédit suit les règles communes : on ne perd jamais ; une erreur donne un indice (`api.bad`) et on réessaie ; après deux erreurs, une aide plus forte ; `api.progress`, `api.good`, `api.later` (jamais `setTimeout`), `api.done`. Tout se fait au doigt, au clic et au clavier, avec de grandes zones à toucher.

## Les défis de rythme et de mémoire

- Un rythme ne fait jamais attendre : après l'exemple, la mesure **tourne en boucle** et l'enfant entre quand il veut. Le défi `rhythm` le fait tout seul (`patterns`, `pulse`, `group`, `bar`, `hint` ; en option `draw`, `need`, `ear`, `ghost`, `playText`). Un défi de rythme inédit s'appuie sur `rhythmGame` de `js/rhythmLoop.js`, qui fournit la boucle, le jugement, la ligne de retour (où sont tombés les coups) et l'aide ; jamais sur un cycle « j'écoute, je joue, on me juge ». Modèles : `japonDonka` (deux sons), `indeTala` (une roue), `sentierTour` (chacun son tour).
- L'enfant peut produire **tous les sons de l'exemple**, au doigt, à la souris et au clavier. `rhythm` montre deux boutons dès que ses rythmes mêlent X (fort) et x (léger) ; `labels` les renomme. Un défi inédit appelle `rhythmKeys(api.key, premier, second?)` : la main gauche pour un son, la droite pour l'autre, et `keyHint` l'écrit à l'écran.
- Deux mains qui tombent ensemble : `{ kind: 'gauche', also: 'droite' }` dans `steps` ; chaque main est jugée. `playText` peut être une fonction de la manche.
- Un son qui répond à un geste se joue **sans `delay`** (`playInstrument('djembe', 60, { quiet: true, kind: 'sfx' })`) : il part aussitôt. Avec `delay`, même 0, il est programmé, 30 ms plus tard. Le son d'abord, l'animation ensuite. Un bouton qui fait de la musique répond au toucher : `h('button', { ...onTouch(fn) })`, jamais `onclick`. Pour juger un moment, `tapTime()` de `js/clock.js`, pas l'horloge du contexte audio.
- Un défi inédit sans `skill` reste toujours au niveau 0 : choisir l'exercice dont il suit le niveau (`reading`, `listening`, `intervals`…).
- Le kit déclare ces défis dans `rhythms: ['<type>']` : ils se rejouent alors dans « Jeux de rythme ».
- Les phrases du défi `echo` et de la Mémoire viennent de `js/melody.js` : de vrais motifs, avec des silences. Une gamme offerte à la Mémoire indique son instrument (`sound`) et son caractère (`style` : 'simple' ou 'vif').
- Peu de répétitions : quatre à six questions par défi suffisent, et on n'entend pas deux fois la même.

## Les sons

- Tout est synthétisé avec Web Audio, sans fichier ni réseau : `voice`, `osc`, `gain`, `filter`, `noise`, `plucked`, `glide` viennent de `js/instruments.js`. Chercher le timbre : attaque, souffle, harmoniques, résonance de la caisse.
- Un instrument mélodique joue juste (moins de 8 centièmes de demi-ton d'écart) et aussi fort que le piano ou la harpe. Le vérifier : `node dev/aventure.mjs sons <id>`.
- Percussions : une note sous 50 = coup accentué, au-dessus = coup léger (voir `hits`).
- Six lieux (`places`), un par étape : un souffle filtré et un ou deux petits bruits (`events`). Le moteur les rend lointains, irréguliers et rares. Pas de tic-tac, pas de sifflet aigu, pas de bruit qui joue des notes : il jurerait avec la musique.
- Une musique d'ambiance (`music`, réglages expliqués en haut de `js/ambientMusic.js`) : la gamme, les instruments et une huitaine de petites phrases écrites à la main, puis ce qui change à chaque étape (`steps`). Le moteur les assemble en chapitres toujours différents, séparés par des silences.
- L'ambiance joue sur la carte, pendant la rencontre et au souvenir. Pendant la découverte, il ne reste que les bruits ; pendant un extrait et pendant le défi, rien du tout.
- L'ambiance reste discrète : environ −40 dB en moyenne, vingt de moins qu'un extrait. `node dev/aventure.mjs ambiances <id> 30 <dossier>` la mesure, et enregistre un spectrogramme et un `.wav` par étape. Régler `level` si l'aventure est plus forte que les autres.
- Offrir un ou deux sons, et une gamme si elle est nouvelle, à la Mémoire musicale (`memory`, avec `unlock: ['<id>', '<étape>']`). Une gamme : `{ id, name, desc, midis, flats?, lights: 'first', color, unlock }`, 5 à 8 notes.

## Les dessins

- SVG écrits à la main, dans le style des autres : formes rondes, aplats de couleurs douces, contour un peu plus foncé, `INK` pour les traits du visage. Pas d'image, pas d'emoji dans les dessins.
- `map` : 680 × 340. Les étapes (`pos`, en %) sont posées sur le chemin en pointillés, espacées d'au moins 12 %, sans cacher les éléments importants, entre 7 et 93 % en largeur et 20 et 80 % en hauteur (le compagnon se tient juste au-dessus).
- `scene` : 680 × 240, coupée à gauche et à droite sur téléphone (« slice ») : l'important est au centre, entre x = 190 et 490. Le compagnon couvre le tiers gauche et le personnage le tiers droit, dans le bas.
- Personnages : objets pour `creatureSVG` (`body`, `ears`, `belly`, `extra`, `front`, `back`…) ; repère 120 × 120, corps centré en (60, 70). On doit reconnaître l'animal au premier coup d'œil. Six personnages bien différents.
- Icônes de souvenir : 64 × 64, lisibles à 80 px, avec le bon nombre de cordes ou de trous.
- La tenue de récompense doit aller aux douze compagnons, à tous les stades (oreilles longues, cornes, grenouille aux yeux en haut de la tête).
- Un nouvel instrument touchable a ses pads (`css` du kit : `.pads-<instrument> .pad-body`), qui ressemblent à l'instrument.

## La vérité et le respect

- `truth` : seulement des faits vérifiés dans une source sérieuse (musée, université, encyclopédie, organisme culturel), lue pour de bon ; l'adresse va dans `docs/aventures/<id>.md`. Un doute ? On ne l'écrit pas, ou on dit qu'on ne sait pas.
- `legend` : les récits, présentés comme tels. Le titre peut changer (`legendTitle`), surtout pour les religions et les récits de peuples vivants, dont on parle avec respect : ce ne sont ni des décors, ni des blagues.
- Tout est original : personnages, noms, dessins, mélodies. Aucun nom, aucune image, aucun air d'une œuvre protégée. Une mélodie traditionnelle ou ancienne n'est permise que si elle est dans le domaine public, vérifiée, et nommée.

## Vérifier

```bash
npm test                                          # chaque étape est complète et jouable aux trois niveaux
node dev/aventure.mjs photos <id> <dossier>       # planches d'images à regarder vraiment (ordinateur, tablette, téléphone)
node dev/aventure.mjs jouer <id> [étape] [niveau] # un robot joue les défis, erreurs comprises
node dev/aventure.mjs sons <id>                   # justesse et volume
node dev/aventure.mjs latence                     # du geste au son dans chaque jeu de rythme, image et son
```

Ce qui a déjà mal tourné, à regarder exprès : une rivière qui ressemble à une route, des oreilles coupées par le bord, un personnage caché par le décor, un élément important caché sur téléphone, un instrument avec le mauvais nombre de cordes, une ombre (`filter: drop-shadow`) posée sur un groupe de touches et qui dédouble les noms des notes, un mot coupé ou un signe de ponctuation seul à la ligne, des étapes posées sur le dessin qu'elles désignent, deux personnages qui se ressemblent.
