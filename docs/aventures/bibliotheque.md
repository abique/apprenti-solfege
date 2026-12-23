# La bibliothèque enchantée

Le Grand Livre de la musique s'est ouvert tout seul : ses pages sont blanches. D'étage en étage, l'enfant retrouve
les notes chez des savants distraits, qui les ont prises pour autre chose. Au bout, le mystère se dénoue :
personne n'avait volé la musique. On n'ouvrait plus le livre, alors elle est partie jouer ailleurs.

```
                    ┌──────────────────────┐
                    │ 5 Coupole : planètes │  Lunette, taupe astronome
                    └──────────┬───────────┴──── toboggan ───┐
  ┌──────────────────────┐  ┌──┴──────────────────┐          │
  │ 4 Théâtre : légendes │◄─│ 3 Atelier : couleurs│          ▼
  └──────────────────────┘  └──────────▲──────────┘  ┌───────────────────┐
  ┌──────────────────────┐  ┌──────────┴──────────┐  │ 6 Salon du        │
  │ 1 Rayon des poèmes   │─►│ 2 Laboratoire       │  │   Grand Livre     │
  └──────────────────────┘  └─────────────────────┘  └───────────────────┘
```

| Étape | Rayon | Savant | Ce qu'il a cru voir | L'idée musicale | Défi | Souvenir |
| --- | --- | --- | --- | --- | --- | --- |
| 1 `poesie` | poésie | Quatrain, rat | des virgules | deux phrases riment quand elles finissent pareil | `biblioRimes` (inédit) | plume d'oie |
| 2 `science` | science | Éprouvette, hérissonne | des bulles | ½ corde = octave, ⅔ = quinte | `quiz` | verres chantants |
| 3 `art` | art | Aquarelle, pieuvre | des taches d'encre | la gamme par tons | `echo` | célesta |
| 4 `legendes` | mythes et légendes | Falène, papillon de nuit | des moustaches | un thème se reconnaît sous son déguisement | `quiz` | masque à moustache |
| 5 `astronomie` | astronomie | Lunette, taupe | des planètes | des rythmes superposés, 3 contre 2 | `biblioOrbites` (inédit) | boîte à planètes |
| 6 `musique` | musique | Opus, le Grand Livre | (il attendait) | la musique en miroir | `compose` | chapeau d'érudit |

## Les deux défis inédits

- **`biblioRimes`** : des vers mélangés, joués au clavecin. On marie ceux qui finissent par les mêmes notes. Après deux
  erreurs, la fin de chaque vers s'affiche en couleurs. Le poème remis en ordre est ensuite joué avec sa basse, chaque
  vers marqué de sa lettre (AABB, ABAB, ABBA). Aux niveaux 1 et 2, des vers commencent pareil sans rimer.
- **`biblioOrbites`** : derrière les nuages, des planètes chantent en tournant, chacune à sa vitesse. On allume les
  siennes jusqu'à obtenir la même musique. Le message dit s'il en manque une ou s'il y en a une de trop ; après deux
  erreurs, les orbites s'allument à travers les nuages. Au niveau 2, Tic et Tac ont la même voix : seul leur rythme diffère.

## Le morceau en miroir

Trois phrases à gauche, les mêmes à reculons à droite (`shape: [0, 1, 2, 2, 1, 0]`, `backwards()`). Chaque phrase va
d'un accord de Do à un accord de Ré avec Fa♯ ; à l'envers, les deux accords changent de place. Les cartes « maison »
partent de Do et y reviennent : c'est pourquoi la première phrase décide de la fin.

## Musique

Toutes les mélodies sont écrites pour l'appli, sauf l'hymne « Ut queant laxis » (Moyen Âge, domaine public), relevé
sur la notation de GregoBase : <https://gregobase.selapa.net/chant.php?id=2539>.

## Sources des faits

| Étape | Ce que dit l'appli | Sources |
| --- | --- | --- |
| 1, vrai | Guido d'Arezzo, l'hymne, Ut Ré Mi Fa Sol La, un degré plus haut à chaque fois, Si et Do plus tard | [Larousse](https://www.larousse.fr/encyclopedie/musdico/Ut%20queant%20laxis/170480), [New Advent](https://www.newadvent.org/cathen/15244a.htm), [EBSCO](https://www.ebsco.com/research-starters/biography/guido-darezzo) |
| 1, légende | Paul Diacre enroué | [New Advent](https://www.newadvent.org/cathen/15244a.htm) (récit rapporté par Durand) |
| 1, souvenir | dans un clavecin, une plume pince la corde | [Larousse](https://www.larousse.fr/encyclopedie/musdico/clavecin/166849) |
| 2, découverte | moitié = octave, deux tiers = quinte | [ENS Lyon](https://perso.ens-lyon.fr/francois.brunault/diffusion/musique.pdf) |
| 2, vrai | Franklin, 1761, bols de verre, Mozart et Beethoven | [Franklin Institute](https://fi.edu/en/science-and-education/collection/benjamin-franklins-glass-armonica) |
| 2, légende | Pythagore et les marteaux ; avec des marteaux, cela ne marche pas | [ENS Lyon](https://perso.ens-lyon.fr/francois.brunault/diffusion/musique.pdf), [Wikipedia](https://en.wikipedia.org/wiki/Pythagorean_hammers) |
| 3, vrai | « Voiles », 1909, presque tout en gamme par tons ; double sens du titre | [Wikipedia](https://en.wikipedia.org/wiki/Voiles), [Université Laval](https://www.mus.ulaval.ca/sites/mus.ulaval.ca/files/2020-11/REM-26-Ledoux.pdf) |
| 3, vrai | célesta, Paris, 1886, marteaux sur lames de métal | [Schubert Club](https://schubert.org/collection/mustel-celesta%EF%BF%BC/), [Classical Music](https://www.classical-music.com/features/instruments/celesta) |
| 3, légende | Wu Daozi entre dans son tableau | [Wikipedia](https://en.wikipedia.org/wiki/Wu_Daozi) |
| 4, vrai | Berlioz, 1830, un thème dans les cinq parties, la valse, la clarinette grimaçante | [Universalis](https://www.universalis.fr/encyclopedie/symphonie-fantastique/), [Lumen Learning](https://courses.lumenlearning.com/suny-musicapp-medieval-modern/chapter/symphonie-fantastique) |
| 4, légende | le phénix, cinq cents ans, ses cendres | [Wikipédia](https://fr.wikipedia.org/wiki/Phénix) |
| 5, vrai | Kepler, 1619, une musique par planète, la Terre « Mi, Fa, Mi » | [American Physical Society](https://www.aps.org/apsnews/2019/05/this-month-in-physics-history), [Wikipedia](https://en.wikipedia.org/wiki/Harmonice_Mundi) |
| 5, légende | la musique des astres, entendue depuis la naissance | [Aristote, *Du ciel*, II, 9](https://rothfarb.faculty.music.ucsb.edu/courses/251a/Aristotle.html) |
| 6, vrai | Bach, 1747, roi de Prusse, canon du crabe | [Stony Brook](https://www.math.stonybrook.edu/~tony/whatsnew/column/canons-0399/canon7.html), [Wikipedia](https://en.wikipedia.org/wiki/The_Musical_Offering) |
| 6, légende | les livres des bateaux d'Alexandrie | [EBSCO](https://www.ebsco.com/research-starters/library-and-information-science/alexandrian-library), [Wikipédia](https://fr.wikipedia.org/wiki/Bibliothèque_d'Alexandrie) |

À savoir :

- Guido n'a peut-être pas inventé seul le nom des notes ; l'appli dit seulement qu'il s'en servait avec ses élèves.
- Père ou fils Mustel : les sources ne s'accordent pas sur l'inventeur du célesta. L'appli donne le lieu et l'année.
- Le récit des bateaux d'Alexandrie est peut-être embelli : il est donc raconté comme une légende.
- Les correspondances de Kandinsky entre couleurs et instruments n'ont pas pu être vérifiées : elles n'y sont pas.
