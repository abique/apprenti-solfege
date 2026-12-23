# Le bal des squelettes

Sous un vieux donjon, le Grand Bal commence à minuit, mais l'horloge s'est arrêtée à minuit moins une : elle attend la musique du bal, « celle qui fait frissonner… et qui rassure juste après ». C'est le fil de l'aventure : chaque étape donne un secret de la musique sombre, et chaque frisson se pose. Les habitants sont timides et drôles ; rien d'horrible, rien de triste, on peut y jouer le soir.

| | Étape | Qui | On découvre | Défi | Souvenir |
|---|---|---|---|---|---|
| 1 | L'escalier qui craque | Mèche, la bougie qui a peur du noir | majeur et mineur | `quiz` : flamme dorée ou bleue ; au niveau 3, elle change au milieu | la flamme aux deux couleurs |
| 2 | La crypte aux mille os | Rotule, le squelette danseur | la gamme chromatique | `echo` sur des os voisins d'un demi-ton | le xylophone d'os |
| 3 | La tribune de l'orgue | Octavie, l'araignée organiste | la basse obstinée | `quiz` : que fait la basse, sous la mélodie ? | le petit orgue |
| 4 | Le potager de minuit | Navet, le petit zombie jardinier | le suspense : grave, trémolo, accélération, silence | `rhythm` : ses pas, et surtout ses silences | la contrebasse |
| 5 | La porte qui grince | Soupir, le fantôme qui chante | la dissonance qui se pose | `balApaiser` (inédit) | la clé qui apaise |
| 6 | La salle de bal | Froufrou, la maîtresse du bal | la valse à trois temps, le refrain | `compose` : refrain, couplet, refrain, couplet, refrain | le haut-de-forme |

À la fin : minuit sonne, le donjon s'allume, on danse. Tenue : haut-de-forme de bal. Mémoire musicale : deux sons (os, voix de fantôme) et « la gamme de minuit » (La mineur harmonique).

## Le défi inédit : `balApaiser`

Une porte grincheuse joue un accord tendu et tremble. Toucher une clé fait entendre cet accord, puis celui où la clé l'emmène ; « Tourner cette clé » valide. La bonne clé pose l'accord (majeur ou mineur), la porte sourit et s'ouvre d'un cran. Quatre verrous, chacun dans une autre tonalité.

- Un accord tendu contient toujours le triton (la note sous la tonique, et la quarte) ; la bonne clé le résout : « Si monte sur Do, Fa descend sur Mi ».
- Fausses clés : `ailleurs` (le même accord, plus loin : il grince autant), `cogne` (une note se cogne), `presque` (une note reste en l'air ; à partir du niveau 2). La réponse ne dépend pas du goût : `balRubs` compte les secondes, septièmes et tritons, et les tests vérifient qu'une seule clé n'en a aucun.
- Une erreur : un conseil qui dépend de la clé. Deux erreurs : la bonne clé brille. On ne perd jamais.
- Clavier : 1 à 4 choisit une clé, Entrée la tourne, Espace rejoue l'accord. Robot : `dev/robots/balApaiser.js`.

## Musiques

Tout est composé pour l'appli, sauf trois citations du domaine public, nommées à l'écran :

- « Au clair de la lune » : anonyme, XVIIIe siècle — <https://fr.wikisource.org/wiki/Au_clair_de_la_lune_(chanson)>. En majeur, puis en mineur.
- « Dies irae » : chant grégorien du XIIIe siècle, ses quatre premières notes (Fa Mi Fa Ré), en basse obstinée — <https://en.wikipedia.org/wiki/Dies_irae>.
- Saint-Saëns, « Danse macabre », op. 40 (1874), les huit premières mesures du thème du violon, arrangées pour xylophone d'os. Le compositeur est mort en 1921. Notes lues sur la partition de l'article — <https://en.wikipedia.org/wiki/Danse_macabre_(Saint-Sa%C3%ABns)>.

La valse finit par une tierce picarde (un accord majeur au bout d'un morceau en mineur) — <https://dictionnaire-academie.fr/article/A9T1171>.

## Sources des faits

**1. Majeur et mineur**
- Le son d'« Au clair de la lune » tracé le 9 avril 1860 par Scott de Martinville sur un papier couvert de noir de fumée, rejoué en 2008, « l'un des plus anciens enregistrements » que l'on sache relire : Bibliothèque du Congrès — <https://blogs.loc.gov/now-see-hear/2021/08/from-the-recording-registry-phonautograms-c-1853-61/>
- Légende de la flamme bleue : <https://encyclopedia.com/science/encyclopedias-almanacs-transcripts-and-maps/candles-burning-blue> ; T. F. Thiselton-Dyer, *The Ghost World* — <https://www.gutenberg.org/files/45362/45362-h/45362-h.htm>

**2. Gamme chromatique**
- Le xylophone entre dans l'orchestre symphonique avec la « Danse macabre » : Universalis — <https://www.universalis.fr/encyclopedie/xylophone/> ; les os des squelettes, un instrument alors surtout populaire : Hollywood Bowl — <https://www.hollywoodbowl.com/musicdb/pieces/284/danse-macabre>
- Légende de la danse de minuit jusqu'au chant du coq : article cité plus haut.

**3. Basse obstinée**
- Canon de Pachelbel, une basse de deux mesures jouée 28 fois : Chamber Music Society of Lincoln Center — <https://www.chambermusicsociety.org/about-the-music/compositions/pachelbel-canon> ; l'ostinato : cours de Yale — <https://oyc.yale.edu/music/musi-112/lecture-14>
- Tarentelle, et l'araignée innocente : Wellcome Collection — <https://wellcomecollection.org/stories/southern-italy-s-centuries-long-dancing-mania>

**4. Suspense**
- Trémolo de Monteverdi, Venise, 1624, le plus ancien connu pour exprimer l'agitation : *Concise Oxford Dictionary of Music* — <https://encyclopedia.com/arts/dictionaries-thesauruses-pictures-and-press-releases/combattimento-di-tancredi-e-clorinda-il>. À l'écran, on dit prudemment « l'un des tout premiers ».
- Jack et les lanternes de navet en Irlande : National Geographic — <https://www.nationalgeographic.com/history/article/the-twisted-transatlantic-tale-of-american-jack-o-lanterns>

**5. Dissonance**
- Le triton n'a jamais été « interdit par l'Église », il est difficile à chanter : <https://www.nationalgeographic.com/science/article/black-sabbath-devils-interval> ; <https://www.newliturgicalmovement.org/2021/09/the-devil-in-music-myth-debunked.html>. La date du surnom « diable en musique » est discutée : on ne la donne pas.
- Fantômes japonais sans pieds : LACMA, d'après Maruyama Ōkyo — <https://collections.lacma.org/object/147550> ; <https://hyakumonogatari.com/2011/01/20/why-do-japanese-ghosts-not-have-feet/>. Tous ne sont pas ainsi, et l'origine est incertaine : d'où « on raconte ».
- Le soupir, silence d'une noire : <https://www.universalis.fr/dictionnaire/soupir/>

**6. Valse**
- Trois temps, de l'allemand *walzen*, tourner : <https://encyclopedia.com/literature-and-arts/performing-arts/dance/waltz>
- La danse macabre peinte à Paris en 1424-1425 : université de Glasgow — <https://www.gla.ac.uk/myglasgow/library/files/special/exhibns/death/origins.html> ; tout le monde y est invité : Cary Collection, RIT — <https://www.rit.edu/carycollection/la-grande-danse-macabre>
