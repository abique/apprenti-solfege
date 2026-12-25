// Quartier 5 — Les terrasses : les émotions, la méditation, la transe, la musique qui rassemble.
import { any, bend, deg, demo, drum, fade, harmony, inOrder, join, late, loop, part, Q, rest, shift, song, tune } from '../write.js';
import { moodFig } from '../figs.js';

const LINE = '1 2 3:2 5 4 3:2 | 2 3 4:2 3 2 1:2';
/** La même mélodie, dans quatre humeurs. */
const mood = (fast, major) => song(fast ? 0.17 : 0.48, [part('piano', deg(major ? 'majeur' : 'mineur', 72, LINE), 'la mélodie', fast ? 0.85 : 0.5), harmony(major ? 'C Am G C' : 'Cm Ab Gm Cm', { vel: fast ? 0.42 : 0.24, style: fast ? 'temps' : 'arpege' })], { bar: 4, flats: true });
const MOODS = [['Joyeuse', mood(true, true), 'Rapide et majeure.'], ['Agitée', mood(true, false), 'Rapide et mineure.'], ['Tendre', mood(false, true), 'Lente et majeure.'], ['Mélancolique', mood(false, false), 'Lente et mineure.']];

const FEAR = song(0.32, [part('balTremolo', tune('D3:4 | Eb3:4 | D3:4 | Ab3:4'), 'des cordes qui tremblent', 0.6), part('celesta', tune('-:3 Ab5 | -:3 A5 | -:2 Ab5 - | D6:3 -'), 'une petite note, tout là-haut', 0.5)], { flats: true });
const BRAVE = song(0.26, [part('trompette', tune('C4 C4 G4:2 | E4 G4 C5:2 | D5 C5 B4 D5 | C5:4'), 'une montée vers le haut', 0.65), harmony('C C G C', { vel: 0.35 }), drum('pirateTambour', 'X-xxX-x-', 'le pas', { times: 2, vel: 0.5 })], { bar: 4 });
const SOFT = song(0.5, [part('violon', tune('E4:2 D4 E4 | G4:3 E4 | F4:2 E4 D4 | E4:4'), 'une ligne qui se balance', 0.4), harmony('C G F C', { style: 'arpege', vel: 0.26 })], { bar: 4 });
const RECIPES = [['La peur', FEAR, 'Des notes serrées, un tremblement, du vide au milieu.'], ['Le courage', BRAVE, 'Une trompette, des sauts vers le haut, un pas bien marqué.'], ['La tendresse', SOFT, 'Lent, doux, régulier : ça se balance comme un berceau.']];

const WOLF = tune('D3:1.5 Eb3:0.5 D3 A2 | D3:3 -');
const FAIRY = tune('A5 E5 B5 E5 | C6 B5 A5:2');
const HERO = tune('G4:0.5 C5:1.5 E5 G5 | E5:3 -');
const CAST = [['L’ogre', 'contrebasse', WOLF], ['La fée', 'celesta', FAIRY], ['Le chevalier', 'trompette', HERO]];
const STORY = song(0.36, [part('trompette', join(HERO, rest(24)), 'le chevalier', 0.6), part('contrebasse', late(join(WOLF, rest(16)), 8), 'l’ogre', 0.95), part('celesta', late(join(FAIRY, rest(8)), 16), 'la fée', 0.7), part('trompette', late(HERO, 24), 'le chevalier', 0.6)], { bar: 8, flats: true });

const WAIT = song(0.42, [part('piano', tune('C4 D4 E4 F4 | G4 A4 B4:6'), 'elle monte, et s’arrête juste avant…', 0.7)], { bar: 4 });
const LAND = song(0.42, [part('piano', tune('C4 D4 E4 F4 | G4 A4 B4:4 | C5:4'), 'elle arrive !', 0.7), harmony('C:4 G7:6 C:4', { vel: 0.28 })]);

const emotions = {
  id: 'emotions', quarter: 'terrasses', name: 'La musique et les émotions', room: 'Le jardin des humeurs', color: '#ee6f8d',
  intro: 'Dans ce jardin poussent la joie, la peur, la tendresse… Une même mélodie peut donner toutes ces fleurs. Tu veux voir ?',
  savoirs: [
    {
      id: 'boussole', title: 'La boussole des humeurs',
      text: ['Pourquoi une musique paraît-elle gaie ou triste ? Deux réglages comptent beaucoup : la *vitesse*, et le *mode* (majeur ou mineur). Vite et majeur, c’est souvent la joie. Lent et mineur, la mélancolie.', 'Les nuances, la hauteur et le timbre ajoutent leur grain de sel. Essaie : la mélodie du laboratoire reste la même, et pourtant…'],
      fig: moodFig,
      toy: { type: 'humeur', text: 'Change un seul réglage à la fois. Lequel a le plus d’effet sur toi ?' },
      demos: MOODS.map(([name, score]) => demo(name, score)),
      more: 'Le tempo est sans doute le réglage le plus fort : ralentis une chanson joyeuse, elle devient rêveuse. Cela ressemble à notre façon de parler et de bouger : quand on est triste, on parle lentement, bas, tout doucement ; quand on est content, on va vite et on monte dans l’aigu. Le lien entre majeur et joie, lui, s’apprend en grande partie en écoutant.',
      words: [['mélancolie', 'une tristesse douce, un peu rêveuse']],
      qs: [
        ...[0, 1].map(() => () => { const m = any(MOODS); return Q('Pour la boussole des humeurs, cette version est plutôt…', m[0].toLowerCase(), MOODS.map((x) => x[0].toLowerCase()).filter((x) => x !== m[0].toLowerCase()), `${m[2]} Mais si tu y entends autre chose, tu as le droit !`, { hear: m[1] }); }),
        Q('Pour rendre une mélodie joyeuse plus mélancolique, on peut surtout…', 'la ralentir et la mettre en mineur', ['la jouer plus vite et plus fort', 'lui ajouter un tambour'], 'Vitesse et mode : les deux grands réglages de la boussole.'),
        Q('Quand on est triste, on parle souvent…', 'lentement et doucement', ['vite et fort', 'en chantant très aigu'], 'La musique triste fait pareil : elle imite notre voix.'),
      ],
    },
    {
      id: 'recettes', title: 'Les recettes du cinéma',
      text: ['Au cinéma, la musique te dit ce que tu dois ressentir avant même que tu le voies. Pour la *peur* : des notes serrées, un tremblement, et du vide. Pour le *courage* : une trompette, un pas régulier, des sauts vers le haut.', 'Pour la *tendresse* : lent, doux, balancé. Ce sont des recettes : elles marchent bien, mais les plus grands cuisiniers aiment les surprises. Une scène terrible avec une petite musique toute gentille, c’est encore plus étrange !'],
      demos: RECIPES.map(([name, score]) => demo(name, score)),
      more: 'Le silence est l’ingrédient secret des films qui font peur : quand la musique s’arrête d’un coup, on retient son souffle. On appelle « anempathique » une musique qui reste indifférente à ce qui arrive aux personnages, comme un manège joyeux pendant un drame. Le mot est du compositeur et chercheur Michel Chion.',
      words: [['bande originale', 'la musique composée pour un film'], ['trémolo', 'un tremblement : répéter très vite la même note']],
      qs: [
        ...[0, 1].map(() => () => { const r = any(RECIPES); return Q('Pour quelle scène de film choisirais-tu cette musique ?', { 'La peur': 'Quelqu’un avance seul dans un couloir noir', 'Le courage': 'L’héroïne part au secours de ses amis', 'La tendresse': 'Un grand-père berce un bébé' }[r[0]], ['Quelqu’un avance seul dans un couloir noir', 'L’héroïne part au secours de ses amis', 'Un grand-père berce un bébé'].filter((x) => x !== { 'La peur': 'Quelqu’un avance seul dans un couloir noir', 'Le courage': 'L’héroïne part au secours de ses amis', 'La tendresse': 'Un grand-père berce un bébé' }[r[0]]), r[2], { hear: r[1] }); }),
        Q('Un trémolo, c’est…', 'répéter très vite la même note, comme un tremblement', ['glisser d’une note à l’autre, comme une sirène', 'jouer de plus en plus fort, comme un orage'], 'Des violons en trémolo tout doux : frissons garantis.'),
      ],
    },
    {
      id: 'personnages', title: 'Un personnage, une mélodie',
      text: ['Dans *Pierre et le Loup*, de Prokofiev, chaque personnage a son instrument et sa mélodie : l’oiseau est une flûte, le loup, trois cors. Tu entends les cors ? Le loup n’est pas loin, même si personne ne l’a encore vu !', 'Une mélodie attachée à un personnage ou à une idée s’appelle un *leitmotiv*. L’opéra l’a rendu célèbre, et le cinéma ne peut plus s’en passer.'],
      demos: [...CAST.map(([name, instrument, notes]) => demo(name, song(0.36, [part(instrument, notes, name, instrument === 'contrebasse' ? 0.95 : 0.65)], { flats: name === 'L’ogre' }))), demo('Et maintenant, l’histoire', STORY)],
      more: '« Leitmotiv » est un mot allemand : « motif conducteur ». Richard Wagner en a utilisé des dizaines dans ses opéras, qui changent avec l’histoire : le motif d’un héros peut revenir en mineur, au ralenti, le jour où tout va mal. Pierre et le Loup date de 1936 ; Prokofiev l’a écrit pour faire découvrir l’orchestre aux enfants.',
      words: [['leitmotiv', 'une petite mélodie attachée à un personnage, à un lieu ou à une idée']],
      qs: [
        () => { const [name, instrument, notes] = any(CAST); return Q('Tu as rencontré trois personnages dans la salle. Qui arrive ?', name, CAST.map((c) => c[0]).filter((x) => x !== name), { 'L’ogre': 'Une contrebasse, tout en bas.', 'La fée': 'Un célesta léger et aigu.', 'Le chevalier': 'Une trompette qui bondit vers le haut.' }[name], { hear: song(0.36, [part(instrument, notes, name, instrument === 'contrebasse' ? 0.95 : 0.65)], { flats: true }) }); },
        Q('Dans Pierre et le Loup, quel instrument joue l’oiseau ?', 'La flûte', ['Les cors', 'Le tambour'], 'Aiguë et agile, comme lui. Les cors, eux, jouent le loup.'),
        Q('Qu’est-ce qu’un leitmotiv ?', 'Une mélodie attachée à un personnage ou à une idée', ['Une mélodie jouée très vite, pour finir un concert', 'La toute dernière note d’un opéra, tenue très longtemps'], 'Quand elle revient, on pense à lui, même s’il n’est pas là.'),
        inOrder('Dans l’histoire de la salle, dans quel ordre les personnages arrivent-ils ?', ['Le chevalier', 'L’ogre', 'La fée', 'Le chevalier revient'], 'Trompette, contrebasse, célesta, trompette.', { hear: STORY }),
      ],
    },
    {
      id: 'frissons', title: 'D’où viennent les frissons ?',
      text: ['Pendant que tu écoutes, ton cerveau *devine* sans arrêt la suite. Quand il a raison, il est content. Quand il se trompe un peu, il est surpris, et c’est encore meilleur !', 'La musique joue avec cette attente : elle la fait durer, elle la retarde… et tout à coup, l’accord arrive. Certaines personnes ont alors des *frissons*. Dans leur cerveau, les circuits du plaisir s’allument, comme pour un très bon gâteau.'],
      demos: [demo('Elle s’arrête juste avant…', WAIT), demo('Elle arrive !', LAND)],
      more: 'En 2011, à Montréal, l’équipe de Robert Zatorre et Valorie Salimpoor a montré que le cerveau libère de la dopamine, une substance liée au plaisir, pendant les frissons musicaux, et déjà pendant l’attente, juste avant. Tout le monde n’a pas de frissons, et ce n’est pas grave du tout : chacun écoute à sa façon.',
      words: [['tension', 'ce qui fait attendre la suite'], ['détente', 'le moment où l’attente est récompensée']],
      qs: [
        Q('Pendant qu’on écoute une musique, le cerveau…', 'essaie de deviner la suite', ['s’éteint', 'compte les musiciens'], 'Et la musique s’amuse à lui donner raison… ou pas.'),
        () => { const w = Math.random() < 0.5; return Q('Cette phrase est-elle terminée ?', w ? 'Non, elle nous laisse attendre' : 'Oui, elle s’est posée', [w ? 'Oui, elle s’est posée' : 'Non, elle nous laisse attendre'], w ? 'Elle s’arrête sur Si, un demi-ton avant Do. Quel suspense !' : 'Le Do est arrivé : on peut souffler.', { hear: w ? WAIT : LAND }); },
        Q('Faire attendre un accord un peu plus longtemps que prévu, cela…', 'augmente l’envie de l’entendre', ['gâche toujours la musique', 'change son nom'], 'Tension, attente, puis récompense.'),
      ],
    },
    {
      id: 'chacun', title: 'Pas pareil pour tout le monde',
      text: ['Des chercheurs ont fait écouter des musiques d’Europe à des *Mafa*, un peuple des montagnes du Cameroun qui n’en avait jamais entendu. Ils reconnaissaient la joie, la tristesse et la peur mieux qu’au hasard. Il y a donc quelque chose que nous *partageons*.', 'Mais beaucoup dépend aussi de ton pays, de tes habitudes et de tes *souvenirs*. Une chanson toute simple peut faire pleurer ta grand-mère, et toi, pas du tout. Il n’y a pas de mauvaise réponse à « qu’est-ce que tu ressens ? ».'],
      demos: [demo('Et toi, qu’y entends-tu ?', song(0.46, [part('erhu', deg('pentaMineur', 62, '3:2 4 5 | 4:3 3 | 2:2 3 1 | 2:4 | 3:2 4 5 | 6:2 5 4 | 3 2 1:2 | 1:4'), 'une mélodie sans mode d’emploi', 0.6), harmony('Dm Dm Gm F Dm Bb C:2 Dm:2 Dm', { vel: 0.18, style: 'arpege' })], { flats: true }))],
      more: 'L’étude sur les Mafa date de 2009. En 2016, une autre équipe a travaillé avec les Tsimane, en Amazonie bolivienne : ils ne trouvent pas les accords dissonants plus désagréables que les autres. Préférer la consonance n’est donc pas inscrit dans toutes les oreilles. La musique n’est pas tout à fait un langage universel, ni tout à fait un secret de chaque pays.',
      words: [['culture', 'ce qu’on apprend en grandissant avec les autres : langue, cuisine, musique…']],
      qs: [
        Q('Pourquoi une chanson peut-elle émouvoir une personne et pas une autre ?', 'Chacun a ses souvenirs et ses habitudes', ['L’une des deux écoute mal', 'Une chanson n’a qu’un seul sens'], 'Il n’y a pas de mauvaise réponse à « qu’est-ce que tu ressens ? ».'),
        Q('Qu’ont montré les Mafa du Cameroun, en écoutant des musiques d’Europe ?', 'Ils reconnaissaient souvent la joie, la tristesse et la peur', ['Ils y entendaient toujours de la colère, jamais de la joie', 'Ils connaissaient déjà ces musiques, apprises à l’école'], 'Une partie de nos émotions musicales semble partagée.'),
        Q('Les Tsimane de Bolivie trouvent-ils les accords dissonants désagréables ?', 'Pas plus que les autres accords', ['Oui, beaucoup plus', 'Ils ne les entendent pas'], 'Aimer mieux les consonances s’apprend, au moins en partie.'),
      ],
    },
  ],
  links: [['#/play/listening', 'Affiner son écoute'], ['#/adventure/squelettes', 'Aventure : la musique sombre des squelettes'], ['#/piece/chopin-prelude-4', 'Écouter un prélude mélancolique de Chopin']],
  visit: { say: 'La même mélodie peut être gaie ou triste. Il suffit de changer la vitesse et le mode.', ask: 'Celle-ci, vous la trouvez comment ?', reply: 'Elle est lente et mineure : beaucoup de gens la trouvent mélancolique. Mais chacun a le droit de sentir autre chose !', hear: ['boussole', 3] },
};

const BOWL = song(1, [part('tibetCloche', tune('D4:12'), 'une cloche', 0.8)]);
const BREATH = song(0.55, [part('shakuhachi', tune('D4:4 - F4:3 - | G4:5 - - | F4:2 D4:5 - -'), 'un souffle de bambou', 0.7)]);

const meditation = {
  id: 'meditation', quarter: 'terrasses', name: 'La musique et la méditation', room: 'La terrasse du matin', color: '#5ab8a0',
  intro: 'Chut… Ici, on marche doucement. Même moi, je vais moins vite. C’est dire !',
  savoirs: [
    {
      id: 'respirer', title: 'Le premier instrument : ton souffle',
      text: ['Méditer, c’est faire attention à *une seule chose*, tranquillement, sans se fâcher quand l’esprit part se promener. On remarque qu’il est parti, et on revient. C’est tout.', 'Le souffle est un bon guide : il est toujours là. Et la musique peut le porter : un son qui gonfle quand tu inspires, qui se dégonfle quand tu souffles. Assieds-toi bien, relâche les épaules, et essaie *cinq fois*.'],
      toy: { type: 'souffle', text: 'Inspire quand le cercle grandit, souffle quand il rapetisse. Si c’est trop long pour toi, respire à ta vitesse.', seconds: 4 },
      demos: [demo('Un souffle de bambou', BREATH)],
      more: 'Des chercheurs italiens ont remarqué que réciter certaines prières en latin ou certains mantras ralentit la respiration à environ six fois par minute, un rythme qui calme aussi le cœur. Les phrases longues d’un chant font la même chose sans qu’on y pense : pour chanter, il faut expirer longtemps.',
      words: [['méditer', 'poser son attention sur une seule chose, et y revenir doucement'], ['mantra', 'un mot ou une phrase répétés, surtout en Inde et au Tibet']],
      qs: [
        Q('Quand on médite et que l’esprit part se promener, on…', 'le remarque, et on revient tranquillement', ['a perdu, et il faut tout arrêter', 'se gronde, puis on recommence au début'], 'Tous les esprits se promènent. Revenir, c’est cela, l’exercice.'),
        Q('Pourquoi chanter peut-il calmer ?', 'On expire longtemps, et la respiration ralentit', ['On retient son souffle le plus longtemps possible', 'On respire très vite, et le cœur s’emballe'], 'Une phrase chantée est une longue expiration.'),
        Q('Quelle musique accompagnerait le mieux une respiration lente ?', 'Des sons longs qui gonflent et se dégonflent', ['Un tambour très rapide, avec de gros accents', 'Une mélodie pleine de sauts et de surprises'], 'Le son peut montrer le chemin au souffle.'),
      ],
    },
    {
      id: 'ecouter', title: 'Écouter un son jusqu’au bout',
      text: ['Fais sonner une cloche. Au début, tout le monde l’entend. Puis le son baisse, baisse… À quel moment s’arrête-t-il vraiment ? Pour le savoir, il faut écouter *de tout son corps*.', 'La compositrice américaine *Pauline Oliveros* appelait cela le *Deep Listening*, l’écoute profonde : entendre les sons du dehors, ceux de la pièce, ceux de ton propre corps. Tous les sons, même le frigo !'],
      demos: [demo('Une cloche, jusqu’au bout', BOWL), demo('Une goutte dans la grotte', song(1, [part('cristalSalle', tune('E5:5 B4:7'), 'deux gouttes', 0.7)]))],
      more: 'Pauline Oliveros a trouvé ce nom en 1988, après avoir joué dans une immense citerne souterraine, vide, où chaque son résonnait pendant quarante-cinq secondes environ. Un de ses exercices : marche la nuit si doucement que la plante de tes pieds devienne des oreilles.',
      words: [['écoute profonde', 'écouter tous les sons autour de soi, sans les trier (Deep Listening)'], ['résonance', 'le son qui continue après qu’on a joué']],
      qs: [
        Q('Pour entendre la toute fin d’une cloche, il faut…', 'se taire et écouter longtemps', ['taper dessus encore une fois', 'compter très vite'], 'Le son s’éteint si doucement qu’on hésite : est-il encore là ?'),
        Q('Dans l’écoute profonde de Pauline Oliveros, on écoute…', 'tous les sons, même ceux de tous les jours', ['seulement les beaux instruments, bien accordés', 'seulement les sons très forts'], 'Le vent, un pas, le frigo : tout peut être écouté.'),
        Q('La résonance, c’est…', 'le son qui continue après qu’on a joué', ['la première note, jouée un peu trop tôt', 'un silence écrit dans la partition'], 'Dans une citerne ou une grotte, elle peut durer très longtemps.'),
      ],
    },
    {
      id: 'silence', title: 'Le silence fait partie de la musique',
      text: ['En 1952, *John Cage* a présenté une pièce étonnante : 4′33″. Le pianiste s’assied et ne joue *aucune note* pendant quatre minutes et trente-trois secondes. Que reste-t-il ? La pluie sur le toit, les chaises, les gens qui chuchotent : la musique du lieu !', 'Au Japon, il existe un mot pour l’espace entre deux sons : le *ma*. Ce n’est pas un trou. C’est un moment plein d’attention, comme la page blanche autour d’un dessin.'],
      demos: [demo('Du ma entre les notes', song(0.62, [part('koto', tune('D4 - - A4 | - - - - | G4 D4 - - | - - - Eb4 | D4 - - - | D3:4'), 'peu de notes, beaucoup d’espace', 0.85)], { flats: true })), demo('Les mêmes notes, sans espace', song(0.3, [part('koto', tune('D4 A4 G4 D4 Eb4 D4 D3:2'), 'tout serré', 0.85)], { flats: true }))],
      more: 'Cage avait visité une chambre anéchoïque, une pièce où aucun son ne résonne. Il s’attendait au silence ; il a entendu deux sons, un aigu et un grave. On lui a dit que c’étaient ceux de son propre corps. Il en a conclu que le silence complet n’existe pas : il y a toujours quelque chose à écouter. Mozart et Beethoven, eux, plaçaient des silences au meilleur moment pour faire tendre l’oreille au public.',
      words: [['ma', 'mot japonais : l’espace vivant entre deux sons ou deux gestes']],
      qs: [
        Q('Dans 4′33″ de John Cage, qu’écoute-t-on ?', 'Les sons du lieu et du public', ['Un solo de piano très rapide', 'Un disque'], 'Le pianiste ne joue pas : c’est la salle qui devient la musique.'),
        Q('Au Japon, le « ma », c’est…', 'l’espace plein d’attention entre deux sons', ['le gros tambour qui annonce le début', 'une chanson douce pour les mamans'], 'Un vide qui compte autant que les notes.'),
        () => { const m = Math.random() < 0.5; const s = m ? song(0.62, [part('koto', tune('A4 - - - | G4 - D4 - | - - - - | Eb4 - - D4:4'), 'le koto', 0.85)], { flats: true }) : song(0.3, [part('koto', tune('A4 G4 D4 Eb4 D4 G4 A4 G4 D4 Eb4 D4:2'), 'le koto', 0.85)], { flats: true }); return Q('Cette musique laisse-t-elle de la place au silence ?', m ? 'Oui, il y a beaucoup d’espace' : 'Non, les notes se suivent sans pause', [m ? 'Non, les notes se suivent sans pause' : 'Oui, il y a beaucoup d’espace'], m ? 'Entre les notes, on a le temps d’écouter le son s’éteindre.' : 'Elle est jolie aussi, mais elle n’a pas de ma.', { hear: s }); },
      ],
    },
    {
      id: 'traditions', title: 'Des chants pour se recueillir',
      text: ['Partout, des femmes et des hommes se servent du son pour prier ou pour se tenir tranquilles. Les moines *zen* japonais jouaient du *shakuhachi*, une flûte de bambou : un souffle, un son. Au *Tibet*, des moines chantent si grave que l’on dirait un orgue.', 'En Inde, on répète un *mantra*, et la syllabe *Om* se chante longuement. Dans les monastères d’Europe, le *chant grégorien* avance sans tambour, au rythme de la respiration. Pour ces personnes, ce n’est pas un spectacle : on écoute avec respect.'],
      demos: [demo('Un souffle de shakuhachi', BREATH), demo('Un chant très grave', song(1, [part('tibetChant', tune('A1:4 A1:4'), 'des voix très graves', 0.8), part('tingsha', tune('-:6 E6:4'), 'de petites cymbales', 0.9)])), demo('Un chant à l’unisson', song(0.6, [part('sentierChoeur', deg('dorien', 50, '1 2 3:2 | 2 1 0:2 | 1 2 1:4'), 'des voix ensemble', 0.7)]))],
      more: 'Les moines mendiants joueurs de shakuhachi s’appelaient les komusō, « moines du vide » ; ils portaient un grand panier de paille sur la tête. Ces musiques ont des points communs : un tempo lent ou libre, peu de notes, beaucoup de répétitions, un son qui dure. Tu as déjà croisé ces ingrédients dans la crypte du bourdon.',
      words: [['shakuhachi', 'une flûte japonaise en bambou'], ['recueillement', 'un moment calme où l’on se tourne vers l’intérieur']],
      qs: [
        Q('Quel instrument les moines zen japonais jouaient-ils ?', 'Le shakuhachi, une flûte de bambou', ['Le taiko, un gros tambour', 'La cornemuse'], 'Un souffle, un son.'),
        Q('Qu’ont souvent en commun ces musiques calmes ?', 'Un tempo lent, peu de notes, des sons qui durent', ['Un rythme rapide et beaucoup de cuivres', 'Des mesures à sept temps'], 'Elles laissent de la place au souffle.'),
        Q('Le chant grégorien avance…', 'au rythme de la respiration, sans tambour', ['au rythme d’un gros tambour, comme une marche', 'le plus vite possible, pour impressionner'], 'Les voix montent et retombent ensemble, comme une seule personne.'),
      ],
    },
    {
      id: 'corps', title: 'Ce que le calme fait au corps',
      text: ['Une musique lente ne t’oblige pas à te calmer, mais elle peut t’aider. La *respiration* ralentit, le *cœur* suit un peu, les épaules descendent. Une étude a même remarqué que les moments de *silence* entre les morceaux reposaient encore plus que la musique !', 'Et quand une chorale chante ensemble, les cœurs des chanteurs se mettent à accélérer et à ralentir *en même temps*, parce que tout le monde respire au même moment.'],
      demos: [demo('Une musique qui prend son temps', song(0.95, [part('harpe', tune('D4 A4 F#4:2 | E4 B4 G4:2 | D4 A4 F#4:2 | D4:4'), 'une harpe', 0.5), part('cristalVoute', tune('D3:4 G3:4 D3:4 D3:4'), 'un tapis de lumière', 0.35)]))],
      more: 'La première étude, de Luciano Bernardi, date de 2006 ; celle sur la chorale, menée en Suède par Björn Vickhoff, de 2013. Attention aux promesses magiques qu’on lit parfois : aucune « fréquence miracle » ne soigne les maladies. En revanche, choisir une musique qu’on aime, s’installer et respirer aide vraiment beaucoup de gens à se détendre.',
      words: [['fréquence cardiaque', 'le nombre de battements du cœur par minute']],
      qs: [
        Q('Qu’est-ce qui rapproche les battements de cœur d’une chorale ?', 'Tout le monde respire en même temps', ['Tout le monde porte le même costume', 'Le chef leur dit à quelle vitesse battre'], 'Le cœur suit un peu la respiration, et la chanson la règle.'),
        Q('Dans une étude, qu’est-ce qui reposait encore plus que la musique lente ?', 'Les silences entre les morceaux', ['Les applaudissements', 'Une musique plus forte'], 'Après la musique, le silence paraît plus profond.'),
        Q('On te vend une « fréquence miracle » qui guérit tout. Que penses-tu ?', 'La musique peut détendre, mais elle ne soigne pas tout', ['C’est sûrement vrai, c’est de la science', 'Il faut l’écouter très fort'], 'Il faut se méfier des promesses magiques, et garder le plaisir d’écouter.'),
      ],
    },
  ],
  links: [['#/adventure/tibet', 'Aventure : Le Tibet et le souffle'], ['#/adventure/japon', 'Aventure : le ma, au Japon'], ['#/piece/satie-gymnopedie-1', 'Écouter une Gymnopédie de Satie']],
  visit: { say: 'On va écouter une cloche jusqu’au bout, sans rien dire. Levez la main quand vous n’entendez plus rien.', ask: 'Qui l’a entendue le plus longtemps ?', reply: 'C’est ça, l’écoute profonde : la fin d’un son est aussi belle que son début.', hear: ['ecouter', 0] },
};

const accelerate = (pattern, times, from, to, instrument, vel) => ({ instrument, vel, drum: true, notes: bend(drum(instrument, pattern, '', { times }).notes, from, to) });
const FASTER = song(0.2, [{ ...accelerate('X-xxX-x-', 10, 1.5, 0.6, 'grandTambour', 0.75), name: 'le tambour accélère' }, { ...accelerate('X-X-X-X-', 10, 1.5, 0.6, 'sistre', 0.9), name: 'les grelots le suivent' }]);
const STEADY = song(0.2, [drum('grandTambour', 'X-xxX-x-', 'le tambour', { times: 6, vel: 0.7 }), drum('sistre', 'X-X-X-X-', 'les grelots', { times: 6, vel: 0.9 })], { bar: 8 });
const TECHNO = song(0.115, [drum('grandTambour', 'X---X---X---X---', 'la grosse caisse, à chaque temps', { times: 5, vel: 0.85 }), drum('charleston', '--X---X---X---X-', 'le charleston, à contretemps', { times: 5, vel: 0.45 }), { ...part('contrebasse', loop(tune('- A2:2 A2 - A2:2 C3 - A2:2 A2 - G2:2 A2'), 80), 'la basse', 0.7) }, part('celesta', fade(loop(tune('A4 E5 C5 - A4 E5 D5 -'), 80), 0.1, 0.9), 'une boucle qui arrive petit à petit', 0.5)], { bar: 16 });
const TARANTELLA = song(0.15, [part('concertina', deg('mineur', 69, '5 4 3 4 3 2 | 3 2 1 2 1 0 | 1:3 3:3 | 2 1 0 1:3 | 5 4 3 4 3 2 | 3 2 1 2 1 0 | 1 2 3 2 1 0 | 1:6'), 'la danse', 0.6), drum('sistre', 'XxxXxx', 'le tambourin', { times: 8, vel: 1 }), drum('tambour', 'X--X--', 'les pas', { times: 8, vel: 0.5 })], { bar: 6 });

const transe = {
  id: 'transe', quarter: 'terrasses', name: 'La musique et la transe', room: 'La ronde des tambours', color: '#c4552d',
  intro: 'Ça tourne, ça tourne ! Ne t’inquiète pas : on danse, on rit, et on s’arrête quand on veut.',
  savoirs: [
    {
      id: 'idee', title: 'Être emporté par la musique',
      text: ['As-tu déjà dansé si longtemps que tu as oublié l’heure, la fatigue et même les gens autour ? La musique te portait, et ton corps bougeait tout seul. Dans beaucoup de pays, on va plus loin encore : on appelle cet état la *transe*.', 'Ce n’est pas le tambour qui jette un sort. Un grand savant de la musique, *Gilbert Rouget*, l’a bien expliqué : il faut aussi la danse, les gens, l’histoire à laquelle ils croient, et l’envie d’y aller. La musique *ouvre la porte*, elle ne pousse personne.'],
      demos: [demo('Une ronde qui tourne', STEADY)],
      more: 'Le livre de Gilbert Rouget, La Musique et la Transe, date de 1980. Il y compare des dizaines de cérémonies et montre qu’aucun rythme ne déclenche la transe à lui tout seul : une même musique emporte les uns et laisse les autres tranquillement assis. Il distingue la transe, qui se vit dans le bruit, le mouvement et avec les autres, de l’extase, qui se vit dans le silence, l’immobilité et la solitude.',
      words: [['transe', 'un état où l’on est complètement emporté, souvent par la danse et la musique'], ['extase', 'pour Gilbert Rouget, un état proche, mais vécu dans le silence et l’immobilité']],
      qs: [
        Q('D’après Gilbert Rouget, un tambour peut-il mettre quelqu’un en transe à lui tout seul ?', 'Non : il faut aussi la danse, les gens et l’envie', ['Oui, c’est automatique : personne n’y résiste', 'Oui, s’il est assez gros et joué assez fort'], 'La musique ouvre la porte, elle ne pousse personne.'),
        Q('Transe ou méditation : laquelle se vit le plus souvent dans le mouvement et avec les autres ?', 'La transe', ['La méditation'], 'L’une se vit en dansant, l’autre en se posant.'),
        Q('Oublier l’heure en dansant, c’est…', 'une chose qui arrive à beaucoup de gens', ['une maladie rare et mystérieuse', 'une chose réservée aux musiciens'], 'La musique et le mouvement occupent toute l’attention.'),
      ],
    },
    {
      id: 'ingredients', title: 'Les ingrédients qui emportent',
      text: ['D’un bout à l’autre du monde, on retrouve souvent les mêmes. La *répétition* : le motif tourne, on n’a plus besoin d’y penser. La *durée* : pas trois minutes, mais une heure, une nuit ! La *pulsation*, forte et grave, qu’on sent dans le ventre.', 'Et souvent, le tempo *accélère* peu à peu, le son devient plus fort, tout le monde bouge ensemble. On monte, on monte… puis tout s’arrête, et on redescend doucement.'],
      demos: [demo('Le tambour accélère', FASTER)],
      toy: { type: 'couches', text: 'Construis ta ronde : ajoute les tambours un par un. Laisse tourner un peu et regarde ton pied.', pulse: 0.17, steps: 8, start: [0], loops: [{ name: 'Le gros tambour', instrument: 'grandTambour', notes: tune('C2 -:2 C4 C2 - C4 -'), vel: 0.8 }, { name: 'Les grelots', instrument: 'sistre', notes: tune('C4 -'), vel: 0.96 }, { name: 'Les mains', instrument: 'mains', notes: tune('-:4 C2:2 C4 -'), vel: 0.96 }, { name: 'Le petit tambour', instrument: 'djembe', notes: tune('- C4 C4 - C4 -'), vel: 0.5 }, { name: 'La basse', instrument: 'contrebasse', notes: tune('D2:3 F2:2 D2:3'), vel: 0.7 }] },
      more: 'Remarque le petit tambour de la ronde : il tourne sur six petits temps pendant que les autres en comptent huit. Ces boucles de longueurs différentes empêchent l’oreille de s’ennuyer, tout en la gardant dans la répétition. Rouget a noté que l’accélération et le crescendo se retrouvent dans beaucoup de cérémonies, mais pas dans toutes.',
      words: [['accelerando', 'accélérer peu à peu'], ['crescendo', 'jouer de plus en plus fort']],
      qs: [
        () => { const f = Math.random() < 0.5; return Q('Que fait cette ronde ?', f ? 'Elle accélère' : 'Elle garde le même tempo', [f ? 'Elle garde le même tempo' : 'Elle accélère', 'Elle ralentit'], f ? 'Les coups se serrent : la ronde s’emballe.' : 'Une répétition bien régulière.', { hear: f ? FASTER : STEADY }); },
        Q('Quel mot veut dire « de plus en plus fort » ?', 'Crescendo', ['Accelerando', 'Largo'], 'Accelerando veut dire « de plus en plus vite ».'),
        Q('Quel ingrédient trouve-t-on presque toujours dans ces musiques ?', 'La répétition', ['Un changement toutes les trois secondes', 'De longs silences'], 'Quand un motif tourne, le corps peut s’y installer.'),
      ],
    },
    {
      id: 'traditions', title: 'Des rondes du monde entier',
      text: ['Au Maroc, les *Gnaoua* jouent toute la nuit avec un luth grave, le *guembri*, et de grandes castagnettes de fer. En Turquie, les *derviches tourneurs* tournent sur eux-mêmes, lentement, un bras levé vers le ciel : c’est leur prière.', 'Dans le sud de l’Italie, on dansait la *tarentelle* pour guérir, disait-on, d’une morsure d’araignée. En Sibérie, le *chamane* bat un grand tambour rond pour voyager en esprit. Chaque fois, c’est tout un village qui prend soin des siens.'],
      demos: [demo('Une danse à la façon d’une tarentelle', TARANTELLA), demo('Un tambour, un luth grave', song(0.19, [part('contrebasse', loop(deg('pentaMineur', 38, '1:2 4 5 4:2 3 1 | 2 3 1:2 0 1:3'), 48), 'le luth grave', 0.85), drum('gankogui', 'x-xxx-xx', 'le fer', { times: 6, vel: 0.3 }), drum('mains', '--X---X-', 'les mains', { times: 6, vel: 0.8 })], { bar: 8 }))],
      more: 'L’UNESCO a inscrit la cérémonie des derviches Mevlevi, le sema, et la musique gnaoua au patrimoine de l’humanité. Les Gnaoua descendent en grande partie de personnes amenées de force d’Afrique de l’Ouest ; leur musique garde cette mémoire. Quant à l’araignée de la tarentelle, pour le chercheur italien Ernesto de Martino, la danse soignait surtout les chagrins.',
      words: [['guembri', 'le luth grave à trois cordes des Gnaoua'], ['derviche', 'un membre d’une confrérie de l’islam ; certains prient en tournant'], ['chamane', 'dans certaines sociétés, une personne qui parle aux esprits pour aider les autres'], ['tarentelle', 'une danse rapide du sud de l’Italie, en six-huit']],
      qs: [
        Q('Que font les derviches tourneurs ?', 'Ils prient en tournant sur eux-mêmes', ['Ils font un concours de vitesse', 'Ils fabriquent des tambours'], 'La cérémonie s’appelle le sema.'),
        Q('Dans quel pays jouent les Gnaoua ?', 'Au Maroc', ['En Suède', 'Au Japon'], 'Leur grand luth grave s’appelle le guembri.'),
        Q('On dansait la tarentelle pour guérir, disait-on, d’une morsure…', 'd’araignée', ['de serpent', 'de loup'], 'La tarentule ! Pour le chercheur Ernesto de Martino, la danse soignait surtout les chagrins.'),
        Q('Ti-ta-ta, ti-ta-ta : comment chaque temps de la tarentelle est-il coupé ?', 'En trois : c’est ternaire', ['En deux : c’est binaire', 'En cinq'], 'Comme la gigue, la tarentelle est souvent en six-huit.', { hear: TARANTELLA }),
      ],
    },
    {
      id: 'techno', title: 'La transe des machines',
      text: ['Dans les années 1980, à *Detroit* et à *Chicago*, de jeunes musiciens noirs américains font danser avec des boîtes à rythmes et des synthétiseurs : c’est la *techno* et la *house*. Une grosse caisse à chaque temps, des boucles, et des sons qui arrivent petit à petit.', 'Tu reconnais les ingrédients ? Répétition, durée, basse, montée. Un DJ enchaîne les disques pendant des heures sans jamais couper la pulsation. Les machines sont neuves, l’envie de danser ensemble est très ancienne.'],
      demos: [demo('Une boucle de machine', TECHNO)],
      more: 'Le tempo tourne souvent autour de 120 à 140 battements par minute. Un style né en Allemagne dans les années 1990 s’appelle même « trance ». La montée se fait par couches : on ajoute un son toutes les huit ou seize mesures, on ouvre peu à peu un filtre, puis on enlève la grosse caisse… et on la remet d’un coup. C’est la même science de l’attente que dans une cadence de Mozart.',
      words: [['boîte à rythmes', 'une machine qui joue des percussions toute seule'], ['DJ', 'une personne qui enchaîne et mélange des disques pour faire danser']],
      qs: [
        Q('Où est née la techno, dans les années 1980 ?', 'À Detroit, aux États-Unis', ['À Vienne, en Autriche', 'À Dakar, au Sénégal'], 'Et la house est née à Chicago, une autre grande ville.'),
        Q('Dans cet extrait, où tombe la grosse caisse ?', 'Sur chaque temps', ['Seulement au début', 'Jamais au même endroit'], 'Boum, boum, boum, boum : régulière comme un cœur.', { hear: TECHNO }),
        Q('Qu’est-ce que la techno partage avec les vieilles rondes de village ?', 'La répétition, la durée et la danse ensemble', ['Les instruments, fabriqués à la main', 'Les paroles, chantées en vieux français'], 'Les machines sont neuves, l’envie est ancienne.'),
      ],
    },
  ],
  links: [['#/adventure/amerique', 'Aventure : les tambours d’Amérique'], ['#/adventure/afrique', 'Aventure : l’Afrique et ses boucles'], ['#/rhythm', 'Tenir un rythme longtemps']],
  visit: { say: 'Une musique qui répète et qui accélère donne envie de danser sans s’arrêter.', ask: 'Tapez du pied avec le tambour. Qu’est-ce qu’il fait ?', reply: 'Il accélère, tout doucement, et votre pied l’a suivi !', hear: ['ingredients', 0] },
};

const CALL = tune('D4 F4 G4 A4 | G4 F4 G4:2');
const BACK = tune('A4 G4 F4 D4 | F4 D4 D4:2');
const callBack = song(0.3, [part('afriqueVoix', join(shift(CALL, 0), rest(8), CALL, rest(8)), 'une personne appelle', 0.75), part('pirateChoeur', join(rest(8), BACK, rest(8), BACK), 'tout le monde répond', 0.75), drum('djembe', 'X-x-X-xx', 'le tambour', { times: 4, vel: 0.45 })], { bar: 8 });
const together = (loose) => song(0.34, [0, 1, 2, 3].map((k) => ({ ...drum('mains', 'X-X-X-X-X-X-X-X-', `la personne ${k + 1}`, { vel: 0.95 }), notes: Object.assign(drum('mains', 'X-X-X-X-X-X-X-X-', '', {}).notes.map((n, i) => ({ ...n, at: Math.max(0, n.at + (loose ? [0.35, -0.3, 0.55, 0][k] * [1, 0.6, -0.8, 1, 0.3, -1, 0.7, -0.5][i % 8] : 0)) })), { beats: 16 }) })));
const BAND = [
  { name: 'La batterie : la pulsation', instrument: 'pirateTambour', notes: tune('C2 - C4 - C2 C2 C4 -'), vel: 0.6 },
  { name: 'La basse : le sol', instrument: 'contrebasse', notes: tune('C2:3 C2:3 G2:2 | A2:3 A2:3 E2:2 | F2:3 F2:3 C3:2 | G2:3 G2:3 B2:2'), vel: 0.85 },
  { name: 'Les accords : les murs', instrument: 'afriqueGuitare', notes: strum('C Am F G'), vel: 0.35 },
  { name: 'La mélodie : le visage', instrument: 'flute', notes: tune('G4:2 E4 G4 C5:3 B4 | A4:2 C5 B4 A4:3 G4 | F4:2 A4 C5 D5:3 C5 | B4:2 A4 G4 D5:4'), vel: 0.6 },
];
/** Des accords grattés sur les deuxième et quatrième temps, en boucle de quatre mesures. */
function strum(chords) {
  const tones = { C: [60, 64, 67], Am: [60, 64, 69], F: [60, 65, 69], G: [59, 62, 67] };
  const notes = chords.split(' ').flatMap((c, k) => [2, 6].flatMap((at) => tones[c].map((midi) => ({ midi, at: k * 8 + at, len: 1.5 }))));
  notes.beats = chords.split(' ').length * 8;
  return notes;
}
const LULLABY = song(0.3, [part('sentierVoix', deg('majeur', 60, '5:2 3 5:2 3 | 4:2 2 3:3 | 5:2 3 5:2 3 | 2:2 0 1:3'), 'une voix qui berce', 0.55), part('harpe', tune('C3:3 G3:3 | F3:3 C3:3 | C3:3 G3:3 | G2:3 C3:3'), 'un balancement', 0.4)], { bar: 6 });
const WORK = song(0.42, [part('pirateChoeur', tune('D4 F4 A4:2 | G4 E4 D4:2 | D4 F4 A4 C5 | A4 G4 D4:2'), 'l’équipage', 0.75), drum('pirateTambour', 'X-X-', 'on tire sur la corde !', { times: 4, vel: 0.7 })], { bar: 4 });
const FEAST = song(0.17, [drum('taiko', 'X---X-x-X-x-XXx-', 'le grand tambour', { times: 3, vel: 0.8 }), part('japonFue', deg('pentaMineur', 74, '1:2 2 3 4:2 3 2 | 3:2 2 1 2:4 | 4:2 5 4 3:2 2 1 | 2 3 2 1 1:4 | 1:2 2 3 4:2 3 2 | 3 2 1 0 1:4'), 'la flûte de la fête', 0.5), drum('kane', 'X-xxX-xx', 'la petite cloche', { times: 6, vel: 0.6 })], { bar: 8 });
const MOMENTS = [['Une berceuse', LULLABY, 'Lente, douce, et elle se balance.'], ['Un chant de travail', WORK, 'Un temps très fort revient toujours : c’est là que tout le monde tire.'], ['Une fête de quartier', FEAST, 'Un grand tambour, une flûte, une cloche : on entend un matsuri de loin !']];

const ensemble = {
  id: 'ensemble', quarter: 'terrasses', name: 'La musique qui rassemble', room: 'La grande terrasse', color: '#3f9bd8',
  intro: 'Pose ton cartable, il y a du monde, ici ! Et tout le monde a quelque chose à jouer. Toi aussi.',
  savoirs: [
    {
      id: 'synchro', title: 'Bouger au même moment',
      text: ['Écoute un public applaudir à la fin d’un concert : au début, c’est la pluie. Parfois, sans chef et sans un mot, tout le monde se met à frapper *ensemble*. Le corps humain adore cela !', 'Des chercheurs ont fait sauter des bébés de quatorze mois en rythme, face à une grande personne. Quand elle sautait *en même temps qu’eux*, ils l’aidaient ensuite plus volontiers à ramasser ses affaires. Bouger ensemble nous rend *plus gentils* les uns avec les autres.'],
      demos: [demo('Chacun de son côté', together(true)), demo('Tous ensemble', together(false))],
      more: 'L’étude sur les bébés a été faite au Canada par Laura Cirelli et ses collègues, en 2014. Peu d’animaux savent suivre un rythme : la plupart n’essaient même pas. Un cacatoès nommé Snowball est devenu célèbre parce qu’il danse vraiment en mesure, et change de vitesse quand la musique change.',
      words: [['synchroniser', 'faire arriver des choses au même moment']],
      qs: [
        () => { const l = Math.random() < 0.5; return Q('Ces gens tapent-ils ensemble ?', l ? 'Non, chacun de son côté' : 'Oui, tous ensemble', [l ? 'Oui, tous ensemble' : 'Non, chacun de son côté'], l ? 'Les coups s’éparpillent comme des gouttes de pluie.' : 'Un seul grand clap, à chaque fois.', { hear: together(l) }); },
        Q('Après avoir sauté en rythme avec une grande personne, les bébés…', 'l’aidaient plus volontiers', ['se sauvaient', 's’endormaient aussitôt'], 'Bouger ensemble rapproche, même quand on est tout petit.'),
        Q('Snowball est un cacatoès célèbre parce qu’il…', 'danse en mesure', ['lit les partitions', 'joue du piano'], 'Très peu d’animaux savent suivre un rythme.'),
      ],
    },
    {
      id: 'appel', title: 'L’appel et la réponse',
      text: ['Une personne chante une phrase. Tout le monde répond. Pas besoin de partition, pas besoin de répéter avant : on apprend *en chantant*. C’est l’*appel et réponse*.', 'On le trouve en Afrique, dans le gospel, chez les marins, dans les stades et dans la cour de récréation. Celui qui mène peut inventer ; le groupe, lui, garde la chanson en place.'],
      demos: [demo('Une voix appelle, le groupe répond', callBack)],
      more: 'Cette forme a traversé l’océan avec les Africains réduits en esclavage en Amérique : on l’entend dans leurs chants de travail, puis dans le gospel, le blues, le jazz et le funk. Dans un orchestre de jazz, ce sont parfois les cuivres qui répondent aux saxophones.',
      words: [['appel et réponse', 'une personne chante, le groupe répond'], ['gospel', 'des chants chrétiens nés chez les Afro-Américains']],
      qs: [
        Q('Dans l’appel et réponse, que fait le groupe ?', 'Il répond à la personne qui appelle', ['Il se tait jusqu’à la fin', 'Il chante autre chose en même temps'], 'Et l’on apprend la chanson en la chantant.'),
        Q('Qu’entends-tu ?', 'Une voix qui appelle, un groupe qui répond', ['Un canon : la même mélodie, en retard', 'Une seule personne qui se parle tout bas'], 'Ils ne chantent pas en même temps : ils se parlent.', { hear: callBack }),
        Q('Pourquoi cette forme est-elle si pratique ?', 'On peut participer sans connaître la chanson avant', ['Elle se chante très vite, donc elle finit plus tôt', 'Personne n’a besoin d’écouter les autres'], 'Il suffit d’écouter et de répondre.'),
      ],
    },
    {
      id: 'roles', title: 'À chacun son rôle',
      text: ['Un groupe, c’est comme une maison. La *batterie* donne la pulsation. La *basse* est le sol : on ne la remarque pas toujours, mais sans elle, tout s’écroule. Les *accords* sont les murs, et la *mélodie*, le visage à la fenêtre.', 'Aucun rôle n’est plus important que les autres. Éteins-en un, et tu verras.'],
      toy: { type: 'couches', text: 'Construis le groupe, un rôle après l’autre. Puis éteins la basse : que manque-t-il ?', pulse: 0.2, steps: 8, start: [0], loops: BAND },
      demos: [demo('Tout le groupe', song(0.2, BAND.map((b) => ({ ...part(b.instrument, loop(b.notes, 32), b.name.split(' :')[0].toLowerCase(), b.vel * 0.85), drum: b.instrument === 'pirateTambour' })), { bar: 8 }))],
      more: 'Dans un orchestre symphonique, quatre-vingts personnes jouent ensemble, rangées en familles : cordes, bois, cuivres, percussions. La cheffe ou le chef ne produit aucun son, mais donne le tempo, équilibre les familles et décide du caractère. Dans un quatuor à cordes, il n’y a pas de chef : on se regarde, et on respire ensemble.',
      words: [['orchestre symphonique', 'un grand orchestre avec cordes, bois, cuivres et percussions'], ['chef d’orchestre', 'la personne qui donne le tempo et le caractère, sans jouer'], ['quatuor', 'un groupe de quatre musiciens']],
      qs: [
        Q('Quel est le rôle de la basse ?', 'Elle porte tout, comme le sol d’une maison', ['Elle joue toujours la mélodie, tout en haut', 'Elle dit au public quand il peut applaudir'], 'On la remarque surtout… quand elle s’arrête.'),
        Q('Dans un orchestre, qui ne produit aucun son ?', 'La cheffe ou le chef', ['Le premier violon', 'La personne aux cymbales'], 'Ses gestes donnent le tempo et le caractère.'),
        () => { const k = any([0, 1, 3]); const names = ['La batterie', 'La basse', 'Les accords', 'La mélodie']; return Q('Il manque quelqu’un dans ce groupe. Qui ?', names[k], names.filter((_, i) => i !== k), ['Plus de pulsation frappée : la batterie n’est pas là.', 'Plus rien dans le grave : la basse n’est pas là.', '', 'Plus de voix devant : la mélodie n’est pas là.'][k], { hear: song(0.2, BAND.filter((_, i) => i !== k).map((b) => ({ ...part(b.instrument, loop(b.notes, 32), b.name.split(' :')[0].toLowerCase(), b.vel * 0.85), drum: b.instrument === 'pirateTambour' })), { bar: 8 }) }); },
      ],
    },
    {
      id: 'moments', title: 'Une musique pour chaque moment',
      text: ['On chante pour *endormir* un bébé, pour *travailler* ensemble, pour se marier, pour dire adieu, pour encourager une équipe. Aucun peuple connu ne vit sans musique.', 'Au Japon, les *matsuri*, les fêtes de quartier, résonnent de tambours et de flûtes. En Bretagne, on danse des heures en se tenant par le petit doigt. Et d’un pays à l’autre, une berceuse se reconnaît souvent : elle est lente, douce, et elle se balance.'],
      demos: MOMENTS.map(([name, score]) => demo(name, score)),
      more: 'En 2019, une grande étude menée par Samuel Mehr a comparé des chants de nombreuses sociétés. Des personnes qui ne connaissaient pas ces langues devinaient, mieux qu’au hasard, si elles écoutaient une berceuse ou un chant de danse. Un chant de travail aide à tirer tous au même moment : la force s’additionne au lieu de se perdre.',
      words: [['berceuse', 'un chant doux et balancé pour endormir un enfant'], ['matsuri', 'une fête japonaise, souvent liée à un sanctuaire, avec tambours, flûtes et chars'], ['fest-noz', 'une fête de nuit bretonne où l’on danse en ronde et en chaîne']],
      qs: [
        ...[0, 1].map(() => () => { const m = any(MOMENTS); return Q('À quel moment cette musique servirait-elle ?', m[0], MOMENTS.map((x) => x[0]).filter((x) => x !== m[0]), m[2], { hear: m[1] }); }),
        Q('Un matsuri, c’est…', 'une fête japonaise', ['un instrument à cordes', 'une berceuse'], 'Avec des tambours, des flûtes, des lanternes… et de bonnes choses à manger.'),
        Q('À quoi sert un chant de travail, chez les marins ?', 'À tirer tous sur la corde au même moment', ['À faire venir le vent quand la mer est plate', 'À endormir l’équipage après le repas'], 'Quand tous tirent ensemble, la force s’additionne.'),
      ],
    },
    {
      id: 'jouer', title: 'Jouer avec les autres',
      text: ['Le secret d’un bon groupe tient en trois mots : *écouter, respirer, sourire*. Écouter les autres plus que soi. Respirer ensemble avant de partir. Et si quelqu’un se trompe, *continuer* : la musique avance, on se rattrape au vol.', 'Tu n’as pas besoin d’être très fort pour jouer avec quelqu’un. Une personne tient deux notes, l’autre invente dessus, et voilà un duo. Demande à ta famille, ce soir !'],
      demos: [demo('Un duo tout simple : deux notes, et une mélodie', song(0.36, [part('piano', loop(tune('C3 G3 C4 G3'), 24), 'quelqu’un tient deux notes : Do et Sol', 0.4), part('piano', tune('-:4 E4:2 G4 A4 | G4:3 E4 | D4 E4 D4 C4 | E4:2 D4:2 | C4:4'), 'quelqu’un invente', 0.65)], { bar: 4 }))],
      toy: { type: 'pads', text: 'À deux sur le même écran : une personne tient les notes de gauche, l’autre invente à droite.', instrument: 'piano', midis: [48, 55, 60, 62, 64, 67, 69, 72] },
      more: 'Accompagner est un art : jouer un peu moins fort que la personne qui chante, la suivre si elle ralentit, lui laisser de la place. Les musiciens de jazz disent qu’il faut avoir de « grandes oreilles ». Et l’on progresse plus vite à plusieurs, parce qu’on n’a pas envie de laisser tomber les autres.',
      words: [['duo', 'deux personnes qui jouent ou chantent ensemble'], ['accompagner', 'soutenir quelqu’un en lui laissant la première place']],
      qs: [
        Q('Tu joues en groupe et tu te trompes. Que fais-tu ?', 'Je continue, et je rattrape les autres au vol', ['Je m’arrête et je recommence du début', 'Je joue plus vite'], 'La musique avance : le plus important est de rester ensemble.'),
        Q('Que veulent dire de « grandes oreilles », pour un musicien de jazz ?', 'Bien écouter les autres', ['Entendre des sons très graves', 'Jouer très fort'], 'On joue mieux quand on écoute plus qu’on ne joue.'),
        Q('Avant de commencer ensemble, les musiciens…', 'respirent en même temps', ['ferment tous les yeux', 'jouent chacun une note au hasard'], 'Une respiration ensemble, et tout le monde part au même moment.'),
      ],
    },
  ],
  links: [['#/adventure/pirates', 'Aventure : les chants des pirates'], ['#/adventure/japon', 'Aventure : le matsuri'], ['#/adventure/afrique', 'Aventure : l’appel et la réponse']],
  visit: { say: 'Dans un groupe, chacun a son rôle. On écoute les autres plus que soi.', ask: 'On fait un appel et réponse ? Je tape un rythme, et vous le refaites !', reply: 'Bravo, vous êtes synchronisés. Et bouger ensemble donne envie de s’entraider : des chercheurs l’ont vu chez des bébés !', hear: ['appel', 0] },
};

export default [emotions, meditation, transe, ensemble];
export { BAND, MOMENTS, STORY };
