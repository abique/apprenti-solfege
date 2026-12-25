# Apprenti Solfège ♪ おんがくの ぼうけん

Une petite application web, **100 % statique** (aucun serveur, aucun compte, aucune dépendance), pour apprendre le solfège en s'amusant, pensée pour les 8–11 ans.

## Ce qu'on y trouve

| Exercice | Ce qu'on apprend | Niveaux |
|---|---|---|
| **Lire les notes** | Nommer une note sur la portée (clé de sol, puis clé de fa) | 8 |
| **L'oreille musicale** | Associer le son au nom de la note (avec le Do comme repère, puis sans) | 7 |
| **Chanter juste** | Chanter la note demandée : le micro vérifie la justesse (peu importe l'octave) | 7 |
| **Les intervalles** | Reconnaître tierces, quintes, octaves… (avec des chansons pour s'en souvenir) | 8 |
| **Les accords** | Majeur « joyeux », mineur « triste », diminué, augmenté, accords de 7e | 8 |
| **Défi chrono** | 60 secondes pour lire ou reconnaître à l'oreille un maximum de notes, sur un niveau déjà atteint | — |
| **Jeux de rythme** | Taper avec une musique qui tourne en boucle, et voir où tombent ses coups ; quatre jeux, plus les rythmes appris en aventure | 3 |
| **Mémoire musicale** | Rejouer une mélodie ou un rythme qui grandit, note par note ou mesure par mesure, en battant son propre record | 4 + 2 |
| **La tour du savoir** | Une encyclopédie de la théorie musicale : lire, écouter, essayer, puis répondre pour faire grandir sa tour | 16 étages |
| **Aventure** | Voyager avec son compagnon et relever des défis musicaux à chaque étape | — |
| **Piano libre** | Jouer librement et voir la note s'afficher sur la portée | — |
| **Salle de concert** | Écouter des morceaux avec leur partition : les notes s'allument pendant la lecture | — |

### La tour du savoir

Seize étages, du son lui-même jusqu'à la musique qui rassemble : mesures, rythmes, intervalles, accords, suites d'accords, modes, figures de style, composition, bourdon, minimalisme, histoire, émotions, méditation, transe. Chaque savoir se lit, s'écoute et s'essaie dans un petit labo. **Rien n'est verrouillé** : les questions ne servent qu'à faire grandir la tour, une fenêtre après l'autre. Quand les seize étages sont construits, le sommet s'ouvre avec huit énigmes difficiles et une porte. La récompense : une fête, une tenue, un diplôme à imprimer, et une **visite guidée** où l'enfant montre sa tour à ses parents, extraits et questions à l'appui.

Le plan est dans [docs/tour/README.md](docs/tour/README.md), les faits vérifiés et leurs sources dans [docs/tour/sources.md](docs/tour/sources.md).

### Aventures

Le compagnon part en voyage sur une carte. À chaque étape : une **rencontre**, une **découverte** (écouter, essayer un instrument), un **défi**, puis un **souvenir** à rapporter. On ne perd jamais : une erreur donne un indice et on réessaie. La difficulté suit le niveau de l'enfant, mais l'aventure ne change ni les niveaux, ni les médailles, ni l'évolution du compagnon.

- **Le chaudron enchanté** : un village gaulois imaginaire, ses lutins, ses fées et ses menhirs. On y découvre le bourdon, la lyre, la question et la réponse, le rythme de gigue, les modes de Ré et de Sol, puis on compose son propre morceau. Personnages, dessins et mélodies sont originaux ; chaque étape sépare « C'est vrai ! » (archéologie, histoire) et « On raconte que… » (légendes). Aucune musique écrite par les Gaulois ne nous est parvenue : les airs sont inventés pour l'appli.
- **Les mystères du Nil** : une nuit d'Égypte ancienne où le soleil refuse de se lever. On y découvre la harpe et l'arpège, le sistre et le rythme de la caravane (maqsoum, malfouf), la gamme « mystérieuse » (double harmonique : Do, Ré♭, Mi, Fa, Sol, La♭, Si), la lecture dans les deux sens, les nuances, puis on compose un morceau en pyramide (A B C B A). Là encore, tout est original, et l'appli dit clairement que la musique des pharaons ne nous est pas parvenue.

- **La nuit des lanternes** (Japon) : la veille d'un matsuri, un coup de vent éteint les lanternes, qui ne brillent qu'en musique. Koto, taiko, shakuhachi, shamisen ; les gammes miyako-bushi et min'yō ; le « ma », ce silence qui compte autant que les notes ; et la mélodie traditionnelle « Sakura » en entier. Les mots japonais sont en kana, avec leur lecture.
- **La bibliothèque enchantée** : les pages du Grand Livre de la musique sont blanches, ses notes sont parties jouer ailleurs. De rayon en rayon (poésie, science, art, légendes, astronomie, musique), on découvre la rime musicale, l'octave et la quinte sur une corde, la gamme par tons, le thème d'un personnage, le « trois contre deux », puis on écrit un morceau en miroir.
- **Le bal des squelettes** : un bal de minuit plus drôle qu'effrayant, pour comprendre comment la musique fait frissonner, et comment elle rassure. Majeur et mineur, demi-tons, basse obstinée, suspense et silences, dissonance qui se pose, valse.
- **Les voix du sentier** (Amérique du Nord) : le vent d'automne a emporté les voix de chaque paysage. Pulsation, flûte et gamme pentatonique, appel et réponse, tambour d'eau, jeu de chant à deux, mélodie en escalier. Chaque fait nomme le peuple dont il vient ; l'histoire et les airs sont inventés, et l'appli le dit.
- **La Grèce des Muses** : la lyre d'Orphée a perdu sa voix à la veille d'un concert sur l'Olympe. Tétracorde, longues et brèves, canon, dessin d'une mélodie, strophe et antistrophe, et la chanson de Seikilos, la plus ancienne qu'on possède en entier.
- **Le palais des ragas** (Inde du Nord) : quelqu'un a chanté un raga du soir au petit matin, et le soleil ne sait plus l'heure. Bourdon et note Sa, raga, tabla et tala, sitar et notes qui glissent, tihai, puis un raga du matin à composer. [Son document](docs/aventures/inde.md) commence par une introduction pour les parents.
- **La grotte de cristal** : un cristal géant s'est endormi, et chaque salle réveille une de ses facettes. Résonance, pierres qui chantent et mode lydien, motif qui marche, accord par tierces, battements (on accorde un cristal à l'oreille), thème et variations.
- **Le nuage qui écoutait** (Tibet) : un nuage s'est posé sur le monastère et ne veut plus partir ; tout le monde lui crie dessus, personne ne l'écoute. Longues trompes et souffle en relais, musique dessinée en courbes, chant de travail sur un toit, luth dranyen, puis suivre un son jusqu'à ce qu'il disparaisse : une petite expérience d'attention, sans promesse. Le bouddhisme est une religion vivante : il n'apparaît que dans des encadrés annoncés.
- **La fête des petits riens** (Afrique subsaharienne) : cinq amis, de la Gambie au Zimbabwe, disent tous que leur musique n'est « qu'un petit rien » ; tissées ensemble, elles font une fête. Kora, djembé et ses trois voix, cloche ewe et trois contre deux, tambour qui parle yoruba, deux mbiras qui s'emboîtent, polyphonie en boucles. Chaque fait nomme le peuple et le pays dont il vient.
- **Le rouleau aux mille fleurs** (Chine) : une peinture à l'encre, à lire de droite à gauche, reprend ses couleurs quand on joue juste. Musique écrite en chiffres, cloches à deux notes, gongs et rythmes récités de l'opéra de Pékin, guqin qui peint, l'art d'« ajouter des fleurs » à une mélodie, et l'air traditionnel « Mo Li Hua » en entier.
- **Les pirates du Tourneboule** : un drapeau-chaussette, une chanson pour trésor et une île qui se promène. Chant de travail, notes qui sont des lettres (CAFÉ, BAGAGE…), levée, hornpipe égale ou balancée, transposition, couplets et refrain. Ni arme ni combat, et l'appli dit ce qu'étaient les vrais pirates.

Dans toutes les aventures, les personnages, les dessins et les mélodies sont originaux, sauf quelques airs anciens du domaine public, cités dans les documents. Le plan et les sources des onze dernières sont dans [docs/aventures/](docs/aventures/).

Les instruments et les gammes gagnés en aventure deviennent jouables dans **Mémoire musicale**, et les rythmes dans **Jeux de rythme**.

Tous les instruments et bruits de décor sont synthétisés par l'appli, donc disponibles hors ligne.

### Salle de concert

- **Grands compositeurs** : Bach, Mozart, Beethoven, Chopin, Liszt, Debussy, Satie — des morceaux (ou mouvements) complets ; quelques-uns sont marqués « version simplifiée » quand les ornements ou les cadences ont dû être écrits plus simplement.
- **Morceaux d'étude** : les classiques de l'apprentissage (Menuet en sol, Sonatine de Clementi, Burgmüller, Album pour la jeunesse de Schumann…), classés par difficulté.
- **Mes morceaux** : on importe ses propres fichiers **MIDI** (par exemple des musiques de Ghibli ou d'animes achetées) ; ils sont joués avec des notes qui tombent sur le clavier. Ils restent dans le navigateur de l'appareil (IndexedDB) et ne sont envoyés nulle part.

Toutes les partitions fournies sont des œuvres du **domaine public**, transcrites au format [ABC](https://abcnotation.com) dans `music/*.abc`. Les œuvres encore protégées par le droit d'auteur (Yann Tiersen, Joe Hisaishi / Ghibli, musiques d'animes…) ne sont volontairement pas incluses : c'est le rôle de « Mes morceaux ».

Les partitions sont dessinées et jouées par [abcjs](https://github.com/paulrosen/abcjs) (licence MIT, copié dans `vendor/`). Le son de piano échantillonné (police sonore FluidR3) est téléchargé depuis `paulrosen.github.io` la première fois, puis gardé pour le mode hors ligne ; sans connexion, l'appli bascule sur son propre petit synthé. On peut toucher une note de la partition pour l'entendre et voir son nom.

- **Noms des notes** : toujours **Do, Ré, Mi…** en grand, avec la notation **C, D, E…** en petit (réglable : C D E, ドレミ, les deux, ou rien).
- **Difficulté adaptative** : une partie = 10 questions. Avec 8 bonnes réponses sur les 10 dernières, on passe au niveau suivant ; avec 4 ou moins, on redescend réviser. Dans un niveau, les notes les moins bien maîtrisées reviennent plus souvent.
- **S'entraîner plus facile** : dans un exercice, toucher « Niveau 5/8 ▾ » pour rejouer un niveau déjà atteint. Les niveaux suivants restent verrouillés, et l'entraînement ne change ni le niveau, ni les médailles, ni le compagnon (il rapporte des ♪, sans le bonus 3 étoiles).
- **Défi chrono** (lire les notes, oreille musicale) : pour gagner en vitesse sur ce qu'on connaît déjà. On choisit un niveau déjà atteint, on se compare seulement à son propre record (par niveau), une erreur montre la bonne réponse et fait perdre un peu de temps, et le défi ne change ni le niveau ni les médailles. Pour l'activer sur un autre exercice, il suffit d'y ajouter une propriété `chrono` (délais après une bonne réponse et après une erreur).
- **Jeux de rythme** : après l'exemple, la mesure tourne sans s'arrêter, et on entre quand on veut (« Écouter l'exemple » le rejoue au tour suivant). Tout se joue au doigt, à la souris ou au clavier ; quand le rythme a deux sons, une main pour chacun (F et J), ou clic gauche et clic droit. Sous les cases, une ligne montre où chaque coup est tombé : pile, presque, ou en trop. Le retard de l'appareil (son, écran tactile) est mesuré et retiré tout seul. Après trois tours manqués, le tempo ralentit et l'exemple accompagne tout doucement.
- **Latence** : un son qui répond à un geste part dans le bloc suivant (128 échantillons à 44,1 kHz : 3 ms) et ne passe pas par le compresseur de sortie, qui en ajouterait 6. L'appli demande au navigateur les blocs les plus courts ; si le son craque plusieurs fois, elle repasse toute seule à un réglage plus sûr. Le geste (heure donnée par l'appareil), le son (latence de sortie) et l'image (deux images d'avance) sont placés sur une seule horloge, dans `js/clock.js`. Le petit reste propre à chaque appareil s'apprend en jouant, séparément pour le doigt, la souris et le clavier. **Réglages → Vérifier les retards** montre tout cela, et permet d'ajuster l'image. Le reste vient de la machine : 17,6 ms pour les haut-parleurs d'un MacBook Pro, par exemple. Sous Linux, Firefox garde au moins 25 ms d'avance ; `media.cubeb_latency_mtg_frames` à 256 ou 128 dans `about:config` la réduit.
- **Mémoire musicale** : les phrases sont inventées comme de vraies mélodies (une idée, sa réponse, du nouveau, une fin), avec des silences. On repart de la moitié de son record pour ne pas rejouer dix fois le même début. L'instrument « Automatique » suit la gamme (koto pour miyako-bushi, sitar pour Yaman…).
- **Médailles** par exercice : Débutant → Bronze → Argent → Or → Platine → Diamant. On ne perd jamais une médaille gagnée.
- **Plusieurs joueurs** sur le même appareil, chacun avec son prénom, son compagnon (12 petites créatures originales) et éventuellement sa photo prise à la webcam.
- **Un compagnon qui évolue** : Bébé, Apprenti (5 niveaux réussis), Virtuose (14), Maestro (26), tous exercices confondus, avec une petite cérémonie à chaque palier. Chaque exercice lui donne aussi un pouvoir, de la couleur de la médaille. On compte le meilleur niveau atteint : il ne régresse jamais. Les paliers se règlent dans `STAGES` (`js/avatars.js`).
- **♪ à gagner** pour débloquer des tenues pour le compagnon (béret, hachimaki, casque audio, couronne…).
- **Page « Mes progrès »** pour les parents : niveau, taux de réussite, notes à travailler.
- **Clavier MIDI** optionnel (réglages) pour répondre et jouer avec un vrai clavier.
- **Hors ligne** et **installable** sur la tablette (PWA).

## Lancer sur l'ordinateur

Il faut simplement servir le dossier avec n'importe quel serveur web statique :

```bash
python3 -m http.server 8765
```

puis ouvrir <http://localhost:8765>. (Ouvrir `index.html` directement en `file://` ne fonctionne pas : les modules JavaScript l'interdisent.)

## Utiliser sur la tablette Android

Le **micro**, la **caméra** et le **mode hors ligne** ne sont autorisés par les navigateurs qu'en **HTTPS** (ou sur `localhost`). Le plus simple est donc de publier le dossier sur un hébergement statique HTTPS, par exemple **GitHub Pages** :

1. Pousser ce dépôt sur GitHub.
2. Dans *Settings → Pages*, choisir *Deploy from a branch*, branche `main`, dossier `/ (root)`.
3. Ouvrir l'adresse donnée (`https://<utilisateur>.github.io/apprenti-solfege/`) dans Chrome sur la tablette, puis menu ⋮ → **Ajouter à l'écran d'accueil** / **Installer l'application**.

Sur le réseau local en simple `http://` (ex. `http://192.168.1.10:8765` servi depuis le PC du salon), tout fonctionne **sauf** le chant, la photo et le hors ligne.

## Où est stockée la progression ?

Dans le `localStorage` du navigateur, sur l'appareil. Chaque appareil (tablette, PC) a donc sa propre progression. Dans **Réglages → Sauvegarde**, on peut **exporter** un fichier `.json` et l'**importer** ailleurs (aussi possible depuis l'écran « Qui joue ? »). L'application demande au navigateur de ne pas effacer ces données automatiquement.

## Organisation du code

```
index.html, css/style.css      Page et thème
js/main.js                     Routeur (#/home, #/play/reading…), fond animé, démarrage
js/music.js                    Théorie : notes, noms, intervalles, accords
js/audio.js                    Synthétiseur Web Audio (piano doux, bruitages)
js/pitch.js                    Détection de hauteur (YIN) et micro
js/adaptive.js                 Niveaux, fenêtre glissante, médailles
js/storage.js                  Joueurs, sauvegarde, export/import
js/avatars.js                  Créatures SVG : stades, pouvoirs et tenues
js/companion.js                Évolution du compagnon : calcul du stade, cérémonie
js/staff.js, js/piano.js       Portée SVG et clavier tactile
js/adventures/*.js             Une aventure par fichier (+ index.js, score.js : mélodies en texte, challenges.js : types de défis)
js/adventures/kits/*.js        Ce que chaque aventure ajoute : instruments, gammes, bruits, tenue, défi inédit
js/instruments.js              Lyre, harpe, luth, flûte de Pan, chalumeau, carnyx, trompette, bourdon, percussions
js/ambience.js                 Bruits de décor, lointains et rares (forêt, source, forge, Nil, désert…)
js/ambientMusic.js             Musique d'ambiance des aventures : elle s'invente en jouant, dans la gamme du lieu
js/memory.js                   Mémoire musicale : niveaux, sons à gagner, façons de grandir, records
js/melody.js                   Phrases inventées : motifs, réponses, silences, fins (mémoire et jeux d'écho)
js/rhythmLoop.js               Moteur des jeux de rythme : boucle, jugement des coups, ligne de retour, mémoire de rythme
js/rhythm.js                   Jeux de rythme : liste des jeux, rythmes, étoiles
js/tower/                      La tour du savoir : contenu (floors/), règles, questions, labos, figures (voir docs/tour/)
js/exercises/*.js              Un fichier par exercice (+ runner.js, le moteur commun)
js/screens/*.js                Écrans : joueurs, profil, accueil, réglages, piano, progrès, salle de concert
js/library/                    Catalogue des morceaux, chargement d'abcjs, stockage des MIDI importés
js/midifile.js                 Lecture des fichiers MIDI
music/*.abc                    Partitions du domaine public (format ABC)
vendor/                        abcjs (licence MIT)
dev/check-music.html           Vérification des partitions (outil de développement)
dev/compagnons.html            Aperçu des évolutions et pouvoirs des compagnons
dev/aventure.mjs               Photos, robot joueur et mesure des sons d'une aventure (dev/robots : un robot par défi inédit)
docs/aventures/                Guide pour écrire une aventure ; plan et sources de chacune
sw.js, manifest.webmanifest    Mode hors ligne et installation
tests/                         Tests unitaires (Node ≥ 20) : npm test
```

Pour ajuster la difficulté, il suffit de modifier le tableau `LEVELS` en haut de chaque fichier d'exercice (notes, intervalles, tolérance de justesse en cents pour le chant, petits conseils affichés par le compagnon).

**Ajouter une aventure** : tout tient dans deux fichiers, le moteur ne change pas. L'histoire est dans `js/adventures/<id>.js` (carte, étapes, mélodies en texte, défis) ; ses instruments, ses gammes, ses bruits de décor, sa tenue et son défi inédit sont dans `js/adventures/kits/<id>.js`. Le guide complet est dans [docs/aventures/GUIDE.md](docs/aventures/GUIDE.md). Ensuite, l'inscrire dans `ADVENTURES` (`js/adventures/index.js`) et ajouter ses deux fichiers à `CORE` dans `sw.js`.

`npm test` vérifie que chaque étape est complète et jouable aux trois niveaux, et `node dev/aventure.mjs photos|jouer|sons <id>` la montre, la joue et l'écoute dans un vrai navigateur (Node ≥ 22 et Chrome). `rythme`, `memoire` et `tour` font jouer le robot aux autres jeux.

**Ajouter un morceau à la Salle de concert** : écrire `music/<id>.abc` (deux voix `RH` / `LH`, voir les fichiers existants), l'ajouter dans `js/library/catalog.js` et dans la liste `MUSIC` de `sw.js` (pour le hors-ligne), puis ouvrir <http://localhost:8765/dev/check-music.html> : la page vérifie chaque partition (présence dans `sw.js`, avertissements, durée de chaque mesure, même nombre de mesures aux deux mains).

Le service worker charge toujours la dernière version quand l'appareil est en ligne et garde une copie pour le mode hors ligne. Si vous ajoutez un fichier JavaScript, ajoutez-le aussi à la liste `CORE` de `sw.js`.
