# La nuit des lanternes (`japon`)

La veille d'un matsuri d'été, un coup de vent éparpille la musique de la fête dans la vallée. Les lanternes (ちょうちん) ne brillent qu'en musique : elles s'éteignent. Une étape réussie = une lanterne rallumée sur la carte. À la fin, la nuit de la fête et les feux d'artifice (花火).

Deux enfants franco-japonais jouent : c'est leur culture. Les mots japonais sont en kana, avec leur lecture, et chaque personnage porte un mot qui fait un bruit ou un sens (さらさら, ぽちゃん, ちづる, ぽかぽか, チュン, あかり).

## Plan

| Étape | Personnage | L'idée musicale | Défi |
| --- | --- | --- | --- |
| `etang` L'étang des carpes | Sarasa, carpe koï | koto ; miyako-bushi et min'yō, deux gammes de cinq notes aux mêmes piliers | `quiz` : quelle gamme ? (Okinawa en plus au niveau 2) |
| `pont` Le pont du kappa | Pochan, kappa | taiko et kuchi-shōga : don, ka, doko, kara | **`japonDonka`** : chanter, puis jouer au milieu ou sur le bord |
| `bambous` La bambouseraie | Chizuru, grue | shakuhachi et ma, le silence | **`japonMa`** : jouer la dernière note quand le silence est plein |
| `onsen` La source chaude | Poka, macaque | shamisen et sawari | `echo` |
| `theatre` Le théâtre de nô | Chunta, moineau | jo-ha-kyū | `quiz` : comment avance la vitesse ? |
| `fete` La place de la fête | Akari, luciole | la fête : tout l'orchestre | `compose` : jo × 1, ha × 2, kyū × 3 |

Tenue : un masque de renard (きつねのおめん) porté sur le côté de la tête. Mémoire musicale : koto, shamisen et la gamme miyako-bushi.

## Choix musicaux

- Tonique Mi pour toute l'aventure : miyako-bushi = Mi Fa La Si Do, min'yō = Mi Sol La Si Ré. Aucune altération, et les piliers (Mi, La, Si) sont communs : on compare la **même** mélodie, degré pour degré. Le shakuhachi joue min'yō sur Ré (Ré Fa Sol La Do), ses notes naturelles.
- `ride()` change la vitesse sans marche. Dans la composition, les trois parties durent autant l'une que l'autre (la case allumée reste juste) et la vitesse va de 1 temps par seconde à 7 : la phrase de jo s'entend une fois, celle de ha deux fois, celle de kyū trois fois.
- `japonMa` : `judgeTaps` juge la note, avec la même tolérance au retard du matériel (de −0,12 à +0,35 s), plus une marge qui grandit avec la longueur du silence et après une erreur, sans jamais dépasser un demi-temps. Aide : au niveau 0 on voit l'eau monter ; aux autres, la brume la cache après un ou deux temps ; après deux erreurs, l'eau revient avec une goutte par temps.
- `japonDonka` : la mesure tourne en boucle (`js/rhythmLoop.js`). Le rythme et la place du coup sont jugés à part, pour dire à l'enfant ce qui est déjà bon ; la ligne de retour a deux étages, « ka » en haut et « don » en bas.
- Toutes les mélodies sont composées pour l'appli, sauf « Sakura Sakura », air traditionnel nommé sur son bouton.

## Sources

### Gammes et koto
- Les gammes min'yō et miyako-bushi, leurs notes, où on les trouve, la théorie de Koizumi Fumio (1958) : Uemura Yukio, Université des arts de Tokyo, <https://www.geidai.ac.jp/labs/koizumi/results/lecture1_uemura.pdf>
- La gamme d'Okinawa (Do Mi Fa Sol Si) : département d'Okinawa, <https://www.pref.okinawa.jp/kyoiku/kodomo/1002688/1002693.html>
- Koto : 13 cordes, chevalets mobiles, venu de Chine à l'époque de Nara : Bibliothèque nationale de la Diète, <https://www.ndl.go.jp/kaleido/e/entry/24/> ; Stanford SPICE, <https://spice.fsi.stanford.edu/docs/124> ; Senzoku Gakuen, <https://www.senzoku-online.jp/traditional/English/contents/01-koto.html>
- Le koto comparé à un dragon (tête 竜頭, queue 竜尾) : ville de Toyonaka et Osaka College of Music, <https://www.city.toyonaka.osaka.jp/joho/shoukai/miryoku/osakakansaibanpaku/osakaweek.files/so.pdf>
- La carpe et la cascade, les koinobori : JAANUS, <https://aisf.or.jp/~jaanus/deta/k/koinotakinobori.htm>
- « Sakura Sakura », air traditionnel (日本古謡) en hirajōshi : plan de cours, centre d'éducation d'Osaka, <https://www.osaka-c.ed.jp/category/plan/pdf/23_B_02_005_01.pdf> ; époque d'Edo, recueil de koto de 1888, gamme Mi Fa La Si Do : <https://en.wikipedia.org/wiki/Sakura_Sakura>. Jouée en entier (14 mesures), vérifiée note par note sur la partition : <https://en.wikipedia.org/wiki/File:Sakura.song.png>

### Taiko et kappa
- Syllabes don, doko, ka, kara, su : <https://saltfie.github.io/intro-to-taiko/modules/kuchishoga/syllables> (cours d'un club de taiko, pas une institution)
- Kumi-daiko, Oguchi Daihachi, batteur de jazz, années 1950 : Smithsonian, <https://festival.si.edu/blog/nen-daiko-taiko> ; de Suwa, à Nagano : National Endowment for the Arts, <https://www.arts.gov/honors/heritage/roy-and-pj-hirabayashi>
- Orchestre de fête, tambours, flûtes de bambou et petites cymbales (à Aomori) : ministère japonais du Tourisme (MLIT), <https://www.mlit.go.jp/tagengo-db/en/R1-01053.html>
- Kappa : coupelle d'eau, <https://glam.uoregon.edu/yokaisenjafuda/page/kappa> (Université de l'Oregon) ; carapace et concombres, <https://bakemono.lib.byu.edu/yokai/kappa> (Université Brigham Young). Le salut rendu et le nom du kappa-maki : lus seulement dans des résumés de recherche (AMNH, World History Encyclopedia, pages fermées aux robots). Présentés comme « on raconte ».

### Shakuhachi, ma, shishi-odoshi, grue
- Cinq trous, taille et nom, komusō : Senzoku Gakuen, <https://www.senzoku-online.jp/traditional/English/contents/03-shaku8.html> ; Ré et Fa mesurés : UNSW, <https://www.phys.unsw.edu.au/music/flute/shakuhachi/RLsoundclips.html> ; Ré Fa Sol La Do Ré : <https://en.wikipedia.org/wiki/Shakuhachi>
- Le jeu du shakuhachi (départ un peu plus bas, doigt qui frappe un trou, notes liées) : Ethnomusicology Review, UCLA, <https://ethnomusicologyreview.ucla.edu/node/1036>
- Le son du shakuhachi (`js/adventures/kits/japon-flutes.js`) est calculé, mais réglé sur trois enregistrements de Riley Lee (Ro, Tsu et un extrait, page de l'UNSW ci-dessus), qui ont seulement servi à mesurer : ils ne sont ni dans le dépôt, ni dans l'appli. Mesuré : la force des harmoniques de Ré, Fa et Sol graves et leur baisse quand la pression baisse ; le souffle entre les harmoniques, bande par bande ; le souffle qui bat au rythme de la note ; l'ordre d'arrivée des harmoniques ; presque pas de vibrato, plutôt de lentes vagues de force. Pas mesuré : l'aigu (à partir de Ré aigu) et la petite flûte, réglés par calcul, d'après les autres flûtes.
- Le kotsuzumi (`js/adventures/kits/japon-tsuzumi.js`) : S. Ando (Yamaha), « Acoustical Studies of Japanese Traditional Drums Tsuzumi », Acoustical Society of America, 1996, <https://acoustics.org/pressroom/httpdocs/132nd/4amub3.html>. Son enregistrement (deux coups d'ōtsuzumi, puis deux « pon » de kotsuzumi) a servi à mesurer, sans être copié ici : harmoniques à 1, 2, 3, 4… fois la note, la première et la troisième en tête, et une note qui **descend** d'environ 2,5 demi-tons après le coup (de 299 à 257 Hz). Le « ta » (kashira) suit la figure 3 de cette page ; sa hauteur et sa durée sont estimées.
- Le ma, avec l'exemple du shakuhachi : New Music USA, <https://newmusicusa.org/nmbx/elements-of-japanese-music/>
- Shishi-odoshi : ville de Kyoto, <https://kyoto.travel/en/destinations/shisendo-temple/>
- « Deux grues se répondent » est une mélodie inventée ; l'idée des trilles qui imitent les grues vient du répertoire (Tsuru no Sugomori) : <https://komuso.com/pieces/pieces.pl?piece=2218>
- Le merci de la grue (つるのおんがえし) : <https://www.nippon.com/en/japan-topics/b09204/the-grateful-crane.html>

### Shamisen, onsen, macaques
- Trois cordes, plectre, sawari, de la Chine par Okinawa : Senzoku Gakuen, <https://www.senzoku-online.jp/traditional/English/contents/02-shamisen.html> ; la corde grave qui frôle le manche : <https://newmusicusa.org/nmbx/elements-of-japanese-music/>
- Les macaques de Jigokudani, première baignade en 1963 : Université de Kyoto, <https://www.kyoto-u.ac.jp/en/research-news/2018-04-04>
- Le héron de Dōgo Onsen : <https://dogo.jp/en/about.php>

### Nô et jo-ha-kyū
- Jo-ha-kyū, Zeami, le gagaku : Stanford, <https://noh.stanford.edu/form> et <https://gagaku.stanford.edu/en/theory/form>
- « Tout a son jo-ha-kyū, même les oiseaux et les insectes » : Zeami, *Shūgyoku tokka* 『拾玉得花』, texte de l'Institut de recherche sur le nô, Université Hōsei, <https://kyoten-nohken.ws.hosei.ac.jp/words-of-noh/data/zeami-densho/14拾玉得花.docx>
- Le pin de Kasuga et les pins des scènes, plus de 600 ans de nô : MLIT, <https://www.mlit.go.jp/tagengo-db/common/001544980.docx> ; « une théorie dit que… » : <https://www.nohgaku.or.jp/en/journey/nohgakudo_sanpo/first>

### Fête
- Obon, bon odori, lanternes, retour des ancêtres : <https://nippon.com/en/guide-to-japan/gu019003> ; les lumières qui les guident : <https://www.nationalgeographic.com/travel/article/summer-obon-festival-of-the-dead>
- « Tamaya ! Kagiya ! » : ville de Tokyo, <https://www.gotokyo.org/en/story/guide/fireworks-guide/index.html>
- Les renards, messagers d'Inari : <https://nippon.com/en/japan-topics/b09804>

## Pas écrit, faute de source sûre

- La peau du shamisen et du taiko.
- Les airs de fête d'une région précise : l'orchestre de la démo est inventé, il ne porte le nom d'aucun festival.
- L'histoire des masques de renard des stands : l'appli dit seulement qu'on en porte les soirs de fête.
