# Le rouleau aux mille fleurs (Chine)

Une petite introduction pour le parent, puis le plan de l'aventure et la source de chaque fait.

## La musique chinoise en cinq minutes

La Chine est immense : chaque région a ses opéras, ses chansons, ses instruments, et beaucoup de peuples différents y font de la musique. L'aventure n'en montre qu'un petit coin, surtout les musiques han de l'Est et du Nord. Son fil conducteur tient en une phrase : **peu de notes, et mille façons de les faire fleurir**.

```
  mélodie nue        3 ─────── 5 ─────── 6 ─────── 5 ───────     ← ce qui est écrit
                     │         │         │         │
  la flûte (dizi)    3 5 3 ─── 5 6 1̇ 2̇   6 5 3 2   5 ─ 5 ───     ← ses fleurs à elle
  le luth (pipa)     3 ─ 3 ─── 5 6 5 ─── 6 ─ 6 ─── 5 3 2 1      ← ses fleurs à lui
                     ▲         ▲         ▲         ▲
                     tous se retrouvent sur les notes de la mélodie
```

### Cinq notes

Les cinq notes anciennes s'appellent **gōng, shāng, jué, zhǐ, yǔ** (宫商角徵羽). Ce sont des rapports entre les notes, comme Do Ré Mi Sol La dans le « do mobile », et pas des hauteurs fixes. Chacune des cinq peut servir de maison : la même gamme donne alors cinq modes. L'aventure en emploie trois :

| Mode | Maison | Notes (avec 1 = Do) | Où |
|---|---|---|---|
| gong | 1 | Do Ré Mi Sol La | presque partout |
| zhi | 5 | Sol La Do Ré Mi | « Mo Li Hua », la maison de thé, la gamme de Mémoire |
| yu | 6 | La Do Ré Mi Sol | la musique de la montagne |

La musique chinoise connaît aussi le 4 et le 7 : ils passent, ils colorent, mais ils portent rarement la mélodie.

### Le jianpu, la musique en chiffres

简谱 (*jiǎnpǔ*, « notation simple ») : 1 2 3 4 5 6 7 pour Do Ré Mi Fa Sol La Si, avec un do mobile (« 1 = Ré » veut dire que Do est un ré).

| Signe | Sens | Dans `chine.js` |
|---|---|---|
| un point au-dessus | une octave plus haut | `1'` |
| un point en dessous | une octave plus bas | `6,` |
| un trait dessous | croche (deux traits : double croche) | `5_` |
| un tiret après | un temps de plus | `3 -` |
| 0 | silence | (pas employé) |

L'idée vient de la méthode française Galin-Paris-Chevé ; Rousseau avait présenté un système voisin à l'Académie des sciences en 1742. Elle a gagné le Japon, puis la Chine par des étudiants qui y séjournaient, au tout début du XXe siècle. C'est encore la notation la plus courante pour les instruments traditionnels et les recueils de chansons. **À faire en famille :** écrire « Au clair de la lune » en chiffres (1 1 1 2 3 - 2 -).

### L'hétérophonie, ou ajouter des fleurs

Dans le *jiāngnán sīzhú* (« soie et bambou du sud du fleuve », région de Shanghai), les musiciens jouent tous la même mélodie en même temps, mais chacun l'orne à sa façon, selon son instrument. On dit *jiāhuā* (加花), « ajouter des fleurs ». Ce n'est ni un unisson (les voix diffèrent), ni un contrepoint (il n'y a qu'une mélodie), ni un thème suivi de ses variations (tout se passe en même temps). Un musicologue compare cela aux bras d'une rivière qui se séparent et se rejoignent. Le gagaku japonais, le gamelan et bien des musiques du monde font pareil.

Dans le défi, les fleurs sont simplifiées et comptables : bouton (1 note), jasmin (2), lotus (3, la voisine du dessus), prunier (4, une petite course vers la note suivante). Les courses obtenues, comme 5 3 2 1 → 3 ou 3 2 1 6̣ → 2, sont des tournures très courantes dans ce répertoire.

### Les instruments, et leurs cousins

| Instrument | Ce que c'est | Cousin japonais |
|---|---|---|
| **Guzheng** 古筝 | cithare sur table, 21 cordes le plus souvent, un chevalet mobile par corde ; la main gauche appuie pour plier la note | le **koto** (13 cordes), son descendant |
| **Guqin** 古琴 | cithare sans chevalets, 7 cordes, 13 repères ; l'instrument des lettrés ; sons libres, pressés et flottants (harmoniques) | |
| **Pipa** 琵琶 | luth en forme de poire, 4 cordes, frettes ; la « roue » (*lunzhi*) fait durer les notes | le **biwa** |
| **Erhu** 二胡 | vièle à 2 cordes, sans touche ; l'archet passe entre les cordes | (le *kokyū* se joue aussi à l'archet, mais n'en descend pas forcément) |
| **Dizi** 笛子 | flûte traversière de bambou ; une membrane de roseau la fait grésiller | |
| **Sheng** 笙 | orgue à bouche à anches libres, joue des quartes, des quintes et des octaves ; il a inspiré l'harmonica et l'accordéon | le **shō** |
| **Bianzhong** 编钟 | carillon de cloches de bronze sans battant, de section aplatie ; deux notes par cloche, à la tierce | |
| **Daluo, xiaoluo** 大锣, 小锣 | grand et petit gongs de l'opéra ; le son du grand descend, celui du petit monte | |
| **Ban** 板 | claquettes de bois : la pulsation | |

À écouter en famille : Guan Pinghu (guqin, « L'eau qui coule »), Min Huifen (erhu), Wu Man (pipa), Lu Chunling (dizi et sizhu de Shanghai), Wu Wei (sheng). Et « Mo Li Hua », par n'importe quelle chorale d'enfants. Cette liste est une suggestion, sans source particulière.

### Les caractères

Presque tous les clins d'œil portent sur des caractères identiques en chinois simplifié, en chinois traditionnel et en japonais. Les exceptions sont signalées.

| Chinois | Pinyin | Sens | Japonais |
|---|---|---|---|
| 山 水 雨 月 | shān, shuǐ, yǔ, yuè | montagne, eau, pluie, lune | les mêmes : yama, mizu, ame, tsuki |
| 花 | huā | fleur | le même : hana |
| 北京 / 東京 | Běijīng / Dōngjīng | capitale du Nord / de l'Est | 京 est le même (kyō) ; 東 s'écrit 东 en simplifié |
| 知音 | zhīyīn | l'ami qui comprend tout | les mêmes : chiin |
| 起承转合 | qǐ chéng zhuǎn hé | commencer, continuer, tourner, conclure | 起承転結 : le troisième s'écrit autrement, le dernier est un autre mot |
| 简谱, 锣鼓经 | jiǎnpǔ, luógǔ jīng | notation simple, « manuel des gongs et tambours » | caractères simplifiés, propres à la Chine continentale |
| 仓, 台 | cāng, tái | syllabes des gongs | on n'en prend que le son |

Les noms des personnages sont des petits noms redoublés, comme on en donne aux enfants : 丝丝 (*sīsī*, fil à fil), 鸭鸭 (*yāya*, canard), 金金 (*jīnjīn*, doré), 牛牛 (*niúniu*, petit buffle), 花花 (*huāhuā*, fleur-fleur, ou bariolé), 蝈蝈 (*guōguo*, la grande sauterelle verte). La peintre s'appelle Mo : 墨, *mò*, l'encre.

## L'intrigue

Dans une vieille maison de thé dort un long rouleau. Une peintre y a tracé des montagnes et de l'eau à l'encre pâle, puis a posé son pinceau. Dans la marge : « Les couleurs sont dans la musique. » Chaque étape réussie rend ses couleurs à un morceau du rouleau, dans les bleus et les verts des vieux paysages chinois ; à la fin, il est couvert de fleurs, et un sceau rouge (花) apparaît : celui de l'enfant. **Un rouleau chinois se déroule de droite à gauche : la carte aussi.**

| | Étape | Personnage | Idée | Défi |
|---|---|---|---|---|
| 1 | Le jardin du mûrier | Sisi, ver à soie qui compte tout | guzheng, musique en chiffres, le 4 et le 7 sans corde | **`chineChiffres`** : lire une ligne de jianpu et la jouer |
| 2 | L'étang aux cloches | Yaya, canard mandarin tout seul | bianzhong, grande et petite tierce | `echo` sur des cloches à deux notes |
| 3 | Le théâtre du village | Jinjin, singe doré, vedette en attente | gongs de l'opéra, rythmes récités | **`chineLuogu`** : réciter, puis jouer sur deux gongs, en boucle |
| 4 | La montagne qui écoute | Niuniu, buffle d'eau | guqin, la musique qui peint | `quiz` : montagne, rivière, pluie ou lune ? |
| 5 | La maison de thé | Huahua, pie bleue | ajouter des fleurs, hétérophonie | **`chineFleurs`** : faire fleurir une branche comme celle qu'on a entendue |
| 6 | Le pavillon du vent | Guoguo, sauterelle chanteuse | erhu, commencer-continuer-tourner-conclure | `compose` : la mélodie fleurit un peu plus à chaque tour |

Récompense : un bonnet-tigre (虎头帽). Mémoire musicale : le guzheng et une gamme de Sol (étape 1), les cloches (étape 2).

Un seul air existant : **« Mo Li Hua »** (茉莉花, La fleur de jasmin), air traditionnel du domaine public, joué en entier à l'étape 5 et noté dans `JASMINE` (`js/adventures/chine.js`). Tout le reste est composé pour l'app, y compris les rythmes de gongs : ce ne sont pas les formules traditionnelles de l'opéra, mais des formules inventées avec ses syllabes.

## Sources

| Fait | Source |
|---|---|
| « Mo Li Hua » : mélodie, comparée note par note dans deux partitions ; origine sous Qianlong, notée par John Barrow (publiée en 1804) | <https://en.wikipedia.org/wiki/Mo_Li_Hua> ; <https://zh.wikipedia.org/wiki/茉莉花_(民歌)> |
| Jianpu : signes, origine française, passage par le Japon | <https://en.wikipedia.org/wiki/Numbered_musical_notation> |
| Les cinq notes, des rapports plutôt que des hauteurs ; liens avec les couleurs | Harvard, *Sounding China* : <https://soundingchina.fas.harvard.edu/Service.html> ; <https://en.wikipedia.org/wiki/Wuxing_(Chinese_philosophy)> ; <https://ctext.org/fengsutongyi/sheng-yin> |
| Guzheng : 21 cordes, chevalets, Fa et Si en appuyant, ancêtre du koto, soie d'autrefois | <https://en.wikipedia.org/wiki/Guzheng> |
| Bianzhong : 65 cloches, section aplatie, pas de battant, deux notes à la tierce | <https://en.wikipedia.org/wiki/Bianzhong> |
| Tombe du marquis Yi de Zeng : 433 avant notre ère, découverte en 1978, maillets de bois | <https://en.wikipedia.org/wiki/Bianzhong_of_Marquis_Yi_of_Zeng> |
| Canards mandarins : couple fidèle, mariages, *oshidori fūfu* | <https://en.wikipedia.org/wiki/Mandarin_duck> |
| Opéra de Pékin : chant, récitation, jeu, acrobaties ; patrimoine de l'UNESCO (2010) | <https://ich.unesco.org/en/RL/peking-opera-00418> |
| Le grand gong descend, le petit monte | <https://en.wikipedia.org/wiki/Gong> |
| Rythmes récités (*luogu jing*) et leurs syllabes | <https://muse.jhu.edu/article/749456> ; <https://zh.wikipedia.org/wiki/锣鼓经> |
| Guqin : 3 000 ans, 7 cordes, 13 repères, trois sortes de sons | UNESCO : <https://ich.unesco.org/en/RL/the-guqin-and-its-music-00061> |
| « L'eau qui coule » sur le disque d'or de Voyager (1977) | NASA : <https://science.nasa.gov/mission/voyager/golden-record-contents/sounds/> |
| Bo Ya et Zhong Ziqi, *zhiyin* | <https://en.wikipedia.org/wiki/Bo_Ya> ; <https://www.shine.cn/feature/art-culture/2506209388> |
| « Jouer du qin devant un buffle » | <https://silkqin.com/10ideo/dntq.htm> ; <https://en.wiktionary.org/wiki/對牛彈琴> |
| *Jiahua* : tous jouent la même mélodie, chacun l'orne à sa façon | Bureau de l'éducation de Hong Kong : <https://www.edb.gov.hk/attachment/en/curriculum-development/kla/arts-edu/resources/mus-curri/listening-to-chinese-music-e.pdf> |
| Jiangnan sizhu, soie et bambou, maisons de thé, amateurs | <https://en.wikipedia.org/wiki/Jiangnan_sizhu> ; <https://english.shanghai.gov.cn/en-CultureHeritage/20240723/40afe6eae26642b88b82a0bba55c756f.html> ; Stephen Jones : <https://stephenjones.blog/2025/01/17/sizhu-update/> |
| Hétérophonie dans le monde | <https://en.wikipedia.org/wiki/Heterophony> |
| Sheng, pipa, dizi | <https://en.wikipedia.org/wiki/Sheng_(instrument)> ; <https://en.wikipedia.org/wiki/Pipa> ; <https://en.wikipedia.org/wiki/Dizi_(instrument)> |
| Erhu : cordes sans touche, archet entre les deux cordes | Yale : <https://music.yale.edu/browse-collection/erhu-45031973> ; Fitzwilliam Museum : <https://data.fitzmuseum.cam.ac.uk/id/terminology/term-93352> |
| La Tisserande, le Bouvier et le pont des pies ; Tanabata | <https://en.wikipedia.org/wiki/Qixi_Festival> |
| Pie bleue à calotte noire (Chine, Corée, Japon, où elle s'appelle *onaga*) | <https://en.wikipedia.org/wiki/Azure-winged_magpie> |
| Qi-cheng-zhuan-he, *kishōtenketsu*, mangas en quatre cases | <https://en.wikipedia.org/wiki/Kishōtenketsu> ; <https://en.wikipedia.org/wiki/Yonkoma> |
| Insectes chanteurs (*guoguo*), calebasses gardées au chaud, depuis les Tang | Musée Cernuschi (amis du musée) : <https://amis-musee-cernuschi.org/en/chanteurs-et-combattants-en-cage-grillons-et-criquets-en-chine-2/> |
| Rouleaux lus de droite à gauche, sceaux rouges | Metropolitan Museum : <https://www.metmuseum.org/en/essays/chinese-handscrolls> |
| Paysages bleu et vert | <https://en.wikipedia.org/wiki/Wang_Ximeng> |
| Bonnet-tigre des petits enfants | Pitt Rivers Museum, Oxford : <https://bodyarts.prm.ox.ac.uk/index.php/body-arts-and-lifecycles/childhood/126-tiger-hat.html> ; Minneapolis Institute of Art : <https://collections.artsmia.org/art/98062/childs-tiger-hat-china> |

### Simplifications et doutes

- **65 ou 64 cloches ?** Les sources hésitent ; on garde 65, le nombre le plus souvent donné.
- **Les cinq couleurs** : la correspondance entre notes et couleurs passe par les « cinq phases » de la pensée ancienne ; elle est présentée dans un encadré de légende. Elle n'a pas de rapport avec les couleurs des notes dans l'app.
- **Le jianpu** : la date exacte de son arrivée en Chine varie selon les sources ; l'aventure n'en donne pas.
- **Qi-cheng-zhuan-he** est attesté pour les poèmes ; l'appliquer à une mélodie de quatre phrases est une façon commode de l'expliquer. Pour les mangas, la source parle des bandes humoristiques en quatre cases.
- **L'erhu** de l'app descend jusqu'au Do du milieu, un ton plus bas que le vrai (sa corde grave est un Ré) : la mélodie de l'enfant reste ainsi à la hauteur où il l'a composée.
- **« cāng » et « tái »** : dans la pratique, « cāng » désigne souvent le grand gong avec les cymbales et le petit gong ; on garde le cas simple, le grand gong seul.
- **Bo Ya** : la fin de l'histoire est triste (son ami meurt, et il brise son qin). L'app ne la raconte pas.
- **Le buffle** : dans le texte ancien, il finit par dresser l'oreille quand le musicien imite un veau. Niuniu a donc de bonnes raisons de se défendre.
- Les sons sont synthétisés : ils donnent l'idée (la glissade du guzheng, le nez de l'erhu, le grésillement du dizi), pas la richesse des vrais.
