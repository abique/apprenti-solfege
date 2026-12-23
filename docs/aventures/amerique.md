# Les voix du sentier

Le vent d'automne a emporté toutes les voix du sentier dans son écharpe. D'un océan à l'autre, chaque paysage est devenu gris et muet. À la fin, on comprend : le vent voulait chanter, lui aussi, et il n'a pas de voix. Or une flûte, c'est un souffle qui a trouvé sa chanson. L'enfant lui compose un air, et le matin se lève.

L'histoire du vent, les animaux, les dessins et toutes les mélodies sont inventés. L'aventure le dit à chaque étape.

## Le plan

| | Étape | Qui | On découvre | Défi | On garde |
|---|---|---|---|---|---|
| 1 | La baie aux pagaies (Pacifique) | Galette, loutre de mer, gourmande | la pulsation | `rhythm`, les pagaies battent le temps | le caillou |
| 2 | Le canyon sans écho (Sud-Ouest) | Fissa, grand géocoucou, toujours en retard | la flûte, la gamme pentatonique mineure | `echo` à la flûte | la flûte en cèdre |
| 3 | La plaine qui se tait (Plaines) | Moufle, bison, lent et tendre | l'appel et la réponse | `quiz` : que fait le troupeau ? | le battement du tambour |
| 4 | Le lac du tambour d'eau (Grands Lacs) | Clapotis, castor, tout au millimètre | grave, aigu, accorder | **inédit** `sentierAccord` | le « dong » |
| 5 | La neige qui ne rit plus (Arctique) | Pouffine, harfang, trop sérieuse | le chacun son tour (hoquet) | **inédit** `sentierTour` | le rire |
| 6 | La prairie de l'aurore (Est) | Mirabelle, papillon monarque | la mélodie qui descend | `compose`, un escalier de quatre marches | l'écharpe de l'aurore |

Sur la carte, chaque paysage retrouve ses couleurs dès que son étape est réussie. Dans l'air final, chaque voix retrouvée (galets, écho, battement, gouttes, rires) peut accompagner la flûte.

### Les deux défis inédits

- **`sentierAccord`** : deux tambours d'eau. On écoute le modèle, puis le sien, et on tend (↑) ou on détend (↓) la peau jusqu'à la même note. Espace : réécouter les deux. Entrée : valider. Après deux erreurs, on dit le sens et le bon bouton brille.
- **`sentierTour`** : Pouffine chante, on pose ses sons dans ses silences. La ronde tourne sans s'arrêter (`js/rhythmLoop.js`) : elle seule, elle avec l'exemple, puis à toi, aussi longtemps qu'il faut ; deux tours réussis suffisent. Chaque réussite la fait un peu plus rire, et c'est elle qui perd. Après trois tours manqués, c'est un peu plus lent et la petite voix de l'exemple revient.

## Nos choix de respect

- On nomme le peuple dont vient chaque chose, au présent. « Amérindiens » n'apparaît pas : ce sont des centaines de peuples différents.
- **Aucun récit** de ces peuples n'est raconté. La carte `legend` devient un mot, une habitude ou une idée que le peuple concerné a publiés lui-même, avec son propre titre.
- **Rien de cérémoniel.** La nation onondaga écrit que ses chants de cérémonie ne sortent pas de la maison longue : on le dit, et on n'en prend aucun.
- **Pas de faux chant de powwow, pas de syllabes chantées.** L'appel et la réponse sont fredonnés par des bisons.
- **Le grand tambour ne se joue pas et ne se gagne pas.** Il a ses règles dans les nations des Plaines. L'enfant l'écoute, et n'emporte que son battement.
- **Pas de katajjaq imité.** En 2019, des artistes inuites ont demandé qu'on ne reprenne pas leur chant de gorge sans elles. Le jeu de Pouffine est un hululement de harfang ; il garde seulement l'idée de l'alternance, et invite à écouter les vraies chanteuses.
- Les instruments de peuples différents ne sont pas mélangés dans une fausse « musique amérindienne ».
- Dans les dessins : pas de personnage humain, de plumes, de tipi, de totem, de motif peint sur la pirogue (cet art n'est pas à nous), ni d'inukshuk. L'écharpe n'imite aucun vêtement.

## Les sources

Lues en décembre 2026.

**1. La baie.** Les voyages en pirogue, les chants en pagayant et celui des grosses vagues (« hard paddle ») chez les Tulalip : <https://www.heraldnet.com/news/tulalips-canoe-family-sings-dances-and-pulls-together>, <https://www.heraldnet.com/news/canoe-journey-symbol-of-carrying-our-traditions-on-departs-tulalip>. Les dix règles de la pirogue, écrites par des pagayeurs quileutes en 1990 : <https://www.spirasolaris.ca/tenrules.html> (on résume la première, sans la citer).

**2. Le canyon.** Accord d'aujourd'hui des flûtes : <https://flutopedia.com/naf_tunings.htm>. Kevin Locke (lakota) sur l'accord ancien et les airs qui étaient d'abord des chansons : <https://www.arts.gov/stories/podcast/kevin-locke>. Bois et régions : <https://festival.si.edu/articles/1973/the-courting-flute-in-native-american-tradition>. « Yá'át'ééh » : <https://navajowotd.com/word/yaat-eeh>.

**3. La plaine.** Le powwow, le grand tambour, le battement de cœur de la Terre, le double sens de « drum », les règles : <https://plainshumanities.unl.edu/encyclopedia/doc/egp.mus.034.html>. Une voix commence, le groupe reprend : <https://www.open.edu/openlearn/mod/oucontent/view.php?id=139369&section=6>. Voir aussi <https://ictnews.org/archive/the-true-language-of-a-pow-wow-drum/>.

**4. Le lac.** Tambour d'eau, hochets, chants de cérémonie et chants sociaux, par la nation onondaga : <https://www.onondaganation.org/culture/song/>. Peau mouillée et tendue, par Linley Logan (seneca) : <https://folklife-media.si.edu/docs/festival/program-book-articles/FESTBK1993_22.pdf>. « Peuple de la maison longue » : <https://www.haudenosauneeconfederacy.com/who-we-are/>. Le lien avec le lac Ontario : <https://www.onondaganation.org/news/2021/the-onondaga-nations-and-the-haudenosaunees-historical-connection-to-lake-ontario/>.

**5. La neige.** Un jeu à deux, jusqu'au rire ou au souffle court, au Nunavik : <https://nunatsiaq.com/stories/article/65674throat_singing_designated_as_part_of_quebecs_cultural_heritage/>. Le motif et ses silences, l'interdiction par des prêtres, le retour : <https://mustrad.co.uk/articles/inuit.htm>. La demande des artistes inuites : <https://nunatsiaq.com/?p=75699>.

**6. L'aurore.** Les mélodies qui commencent haut et descendent jusqu'à la note grave répétée : même page de l'université du Nebraska que l'étape 3. Les Wabanakis, « peuple du pays de l'aurore » : <https://www.abbemuseum.org/about-the-wabanaki-nations>. Le voyage des monarques : <https://parks.canada.ca/pn-np/on/pelee/nature/faune-wildlife/monarque-monarch>.

## Ce dont on n'est pas tout à fait sûr

- « Ukpik » (harfang en inuktitut) s'écrit aussi *ookpik* ou *uppik* selon les régions, et nous n'avons que des sources secondaires.
- L'histoire ancienne de l'accord des flûtes est discutée : on dit « aujourd'hui », et on donne la parole à Kevin Locke.
- La loutre qui casse ses coquillages sur un caillou : fait bien connu, mais lu seulement en résumé (National Geographic).
- Aucun membre de ces peuples n'a relu cette aventure. Une remarque de leur part passe avant nos choix.
