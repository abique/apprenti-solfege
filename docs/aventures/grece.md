# La Grèce des Muses

Ce soir, sur l'Olympe, les neuf Muses préparent un concert. Mais la lyre d'Orphée a perdu sa voix : sur ses sept cordes, deux seulement chantent encore. Chaque rencontre en rend une. À la fin, les nuages s'ouvrent, la mer grise devient turquoise, et l'enfant écrit le chant du concert.

| Étape | Personnage | On apprend | Défi | Souvenir |
|---|---|---|---|---|
| La grotte d'Hermès | Kélo, la tortue-lyre (très lente) | le tétracorde : quatre cordes voisines, et son jumeau | `echo`, à la lyre-tortue | la lyre-tortue |
| La source de Pégase | Galopin, le poulain ailé (il rate ses atterrissages) | les longues et les brèves : dactyle, anapeste | `rhythm`, aux crotales | les crotales |
| La vallée d'Écho | Écho, la nymphe qui répète la fin… la fin | le canon | `quiz` : ensemble, canon, deux mélodies, canon à trois | l'aulos |
| L'île des Sirènes | Ligéa, la sirène-oiseau (bavarde) | petits pas, grands sauts, glissades | `quiz`, à la voix | la plume de Ligéa |
| Le Labyrinthe | Minou, le bébé Minotaure qui cherche sa chambre | le dessin d'une mélodie | `greceLabyrinthe` (inédit) | la pelote d'Ariane |
| Le concert de l'Olympe | Cerbère : Cer, Bé et Ré, comme la note | strophe, antistrophe, épode | `compose`, forme `[0, 1, 0, 1, 2]` | la couronne de laurier |

Les passages tristes ou violents des mythes ne sont pas racontés : ni la fin d'Eurydice et d'Orphée, ni ce qui arrive à la tortue, au Minotaure ou à Narcisse.

## Le défi inédit : le labyrinthe musical

À chaque carrefour, on entend une phrase. Les couloirs sont dessinés comme des mélodies, une dalle par note : un seul a la même forme. Le compagnon y avance au rythme de la phrase, Minou le suit, et le fil rouge se déroule. Tout en bas, « le fil d'Ariane » garde le chemin complet. À la sortie, ce dessin s'agrandit, et on entend que tous les couloirs font une seule mélodie.

- Niveaux : 2 couloirs (monte ou descend), 3 couloirs (avec « reste »), 4 couloirs (collines et vallées).
- Une erreur : le couloir est un cul-de-sac. On entend ce qu'il chante, puis de nouveau la bonne phrase, pour comparer.
- Deux erreurs : les dalles du bon couloir s'allument en même temps que les notes.
- Les mauvais couloirs ont le même rythme et des pas de la même taille : seule la forme change (`wrongWays`, dans le kit).
- Clavier : 1 à 4 pour choisir, espace pour réécouter.

## La musique

- `greceDorien` : l'octave de Mi à Mi sans altération, faite de deux tétracordes (petit pas, grand pas, grand pas en montant). Les Grecs l'appelaient dorienne. Le « dorien » d'aujourd'hui part de Ré ; pour ne pas mélanger les deux, l'aventure ne donne pas de nom à la gamme.
- Les canons : chaque morceau de 8 pulsations s'accorde avec tous les autres. Le test le vérifie note contre note.
- Le chant final reste à l'unisson ou à l'octave quand les instruments s'ajoutent, sur un bourdon. Les bourdons et les petits accompagnements de cithare sont un choix d'aujourd'hui.
- La chanson de Seikilos est la seule mélodie ancienne. Toutes les autres sont composées pour l'appli. Transcription courante en croches (une pulsation = une unité brève), mesures de 6 : `La Mi: Mi:3 | Do# Ré Mi Ré:3 | Do#: Ré Mi Ré Do# | Si La: Si Sol: | La Do# Mi Ré Do# Ré | Do# La: Si Sol: | La Do# Si Ré Mi Do# | La La: La Fa# Mi`. L'original est noté plus bas, et sa vitesse est inconnue.

## Sources, lues avant d'écrire

**Hermès et la lyre**
- Louvre-Lens, dossier pédagogique « Musiques ! Échos de l'Antiquité » : carapace, peau tendue, sept cordes de boyau, apprentissage auprès d'un maître, aulos à un ou deux tuyaux et à anche double, crotales, Sirènes mi-oiseaux, couronne des concours de Delphes. https://www.louvrelens.fr/wp-content/uploads/2017/10/dossier-pedagogique.pdf
- Smith College, Museum of Ancient Inventions, lyre à carapace. https://www.smith.edu/bigbad/historyscitech/museum/ancient_inventions/hsc12b.htm
- *Hymne homérique à Hermès* (né à l'aube, la lyre à midi, les vaches le soir). https://cts.perseids.org/read/greekLit/tlg0013/tlg004/perseus-eng2/1-91a
- « Tétracorde » et « dorien », CNRTL. https://www.cnrtl.fr/definition/t%C3%A9tracorde et https://www.cnrtl.fr/definition/dorien

**Pégase et les rythmes**
- « Dactyle », CNRTL. https://www.cnrtl.fr/definition/dactyle
- L'hexamètre d'Homère, fiche de l'université de Cambridge publiée par Dickinson College. https://dcc.dickinson.edu/sites/default/files/The%20Dactylic%20Hexameter-%20Greek.pdf
- Les chanteurs d'épopées et leur lyre, Open University. https://www.open.edu/openlearn/history-the-arts/introducing-homers-iliad/content-section-3.3
- Pégase, l'Hélicon et Hippocrène (Pausanias, Ovide, Antoninus Liberalis), textes réunis par Theoi. https://www.theoi.com/Ther/HipposPegasos.html

**Écho et le canon**
- Écho (Ovide et autres), Theoi. https://www.theoi.com/Nymphe/NympheEkho.html
- « Canon », Larousse, dictionnaire de la musique : le mot, et *Sumer is icumen in*. https://www.larousse.fr/encyclopedie/musdico/canon/166584

**Les Sirènes**
- Larousse, mythologie. https://www.larousse.fr/encyclopedie/mythologie/Sir%C3%A8nes/190839
- De la sirène-oiseau à la sirène-poisson, éditions du CTHS. https://books.openedition.org/cths/5035
- Orphée et les Argonautes (Apollonios de Rhodes), Theoi. https://www.theoi.com/Pontios/Seirenes.html

**Le Labyrinthe**
- Pièce d'argent de Cnossos, 300-270 av. J.-C., un labyrinthe au revers, Harvard Art Museums. https://www.harvardartmuseums.org/collections/object/170590
- Larousse, Minotaure (Astérios) et Thésée. https://www.larousse.fr/encyclopedie/mythologie/Minotaure/190242 et https://www.larousse.fr/encyclopedie/mythologie/Th%C3%A9s%C3%A9e/190970

**L'Olympe**
- « Strophe », CNRTL. https://www.cnrtl.fr/definition/strophe
- L'épitaphe de Seikilos : Armand D'Angour, *Antigone*, et l'article de Wikipédia pour la transcription. https://antigonejournal.com/2021/12/song-of-seikilos/ et https://en.wikipedia.org/wiki/Seikilos_epitaph
- Les Jeux pythiques et le laurier, Fondation du monde hellénique. https://www.fhw.gr/olympics/ancient/en/otherg_pithia.html
- Cerbère oublie d'aboyer (Virgile), Theoi. https://www.theoi.com/Ther/KuonKerberos.html
- La lyre placée dans le ciel par les Muses (Hygin). https://ogcma.byu.edu/OrpheusEurydiceANCIENT_Hyginus.htm
- Véga, NASA. https://science.nasa.gov/solar-system/skywatching/night-sky-network/summer-triangle-corner-vega/

## Doutes, et ce qu'on n'a pas écrit

- Seikilos : Ier ou IIe siècle selon les auteurs, d'où « plus de 1800 ans ». Aucune page du Musée national de Copenhague n'a pu être lue. Son mode est discuté : on ne le nomme pas.
- Le nombre de pièces du palais de Cnossos change d'une source à l'autre : on ne le donne pas. Rien ne prouve que ce palais soit le Labyrinthe : on ne le dit pas non plus.
- « Astérios ressemble au mot grec pour étoile » (*astêr*) est une remarque sur le mot, pas une étymologie prouvée.
- Le Musée du Louvre-Lens et l'*Hymne* parlent de sept cordes. Les huit cordes à toucher dans le jeu sont un choix, pour entendre les deux tétracordes.
