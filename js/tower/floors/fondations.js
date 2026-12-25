// Quartier 1 — Les fondations : le son, les mesures, les rythmes.
import { parseNote } from '../../music.js';
import { staffSVG } from '../../staff.js';
import { any, bend, byHand, deg, demo, drum, fillBar, harmony, inOrder, part, Q, shift, song, stretch, tune } from '../write.js';
import { beatsFig, keysFig, noteSign, signFig, signsFig, stairsFig, valueTree, waveFig } from '../figs.js';

const PHRASE = tune('C4 E4 G4 E4 F4 D4 C4:2');
const ALL = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72];
const staffOf = (names, labels = []) => `<div class="staff-box small">${staffSVG({ columns: names.map((n, i) => ({ notes: [parseNote(n)], label: labels[i] })) })}</div>`;

/** La phrase de départ, puis la même avec une seule qualité changée. */
const CHANGES = [
  ['La hauteur', shift(PHRASE, 12), 'piano', 0.7, 'La mélodie est montée d’une octave : c’est sa hauteur qui a changé.'],
  ['La durée', stretch(PHRASE, 1.9), 'piano', 0.7, 'Chaque note dure presque deux fois plus longtemps : c’est la durée.'],
  ['L’intensité', PHRASE, 'piano', 0.24, 'C’est la même phrase, mais jouée tout doucement : c’est l’intensité.'],
  ['Le timbre', PHRASE, 'violon', 0.7, 'Ce n’est plus le même instrument : c’est le timbre.'],
];
const whatChanged = () => {
  const [good, notes, instrument, vel, why] = any(CHANGES);
  return Q('Écoute la phrase, puis sa jumelle. Qu’est-ce qui a changé ?', good, CHANGES.map((c) => c[0]).filter((x) => x !== good), why,
    { hear: song(0.32, [part('piano', PHRASE, 'la phrase', 0.7), part(instrument, Object.assign(notes.map((n) => ({ ...n, at: n.at + 10 })), { beats: notes.beats + 10 }), 'la jumelle', vel)]) });
};
const readNote = () => {
  const list = [['E4', 'Mi'], ['F4', 'Fa'], ['G4', 'Sol'], ['A4', 'La'], ['B4', 'Si'], ['C5', 'Do']];
  const [key, name] = any(list);
  return Q('Comment s’appelle cette note, en clé de sol ?', name, list.map((x) => x[1]).filter((x) => x !== name).slice(0, 3), 'La clé de sol s’enroule autour de la deuxième ligne : c’est le Sol. À partir de lui, on compte vers le haut ou vers le bas.', { fig: staffOf([key]) });
};

const son = {
  id: 'son', quarter: 'fondations', name: 'Le son et les notes', room: 'La cave aux vibrations', color: '#5b9bd5',
  intro: 'Tout en bas de la tour, ça tremble ! C’est normal : sans tremblement, pas de musique.',
  savoirs: [
    {
      id: 'vibration', title: 'Un son, c’est un tremblement',
      text: ['Une corde, une peau de tambour, ta gorge quand tu chantes : pour faire un son, quelque chose doit *trembler*. Ce tremblement pousse l’air, et l’air le porte jusqu’à ton oreille.', 'Si ça tremble lentement, le son est *grave*. Si ça tremble vite, il est *aigu*. Le nombre de tremblements par seconde s’appelle la *fréquence*.'],
      fig: waveFig,
      demos: [demo('Du grave à l’aigu', song(0.6, [part('piano', tune('A1 A2 A3 A4 A5 A6:2'), 'des La de plus en plus aigus', 0.8)])), demo('Le La de l’orchestre', song(1, [part('violon', tune('A4:3'), 'le La, 440 tremblements par seconde', 0.7)]))],
      more: 'La fréquence se compte en hertz. Le La qui sert à accorder les orchestres fait 440 hertz : 440 tremblements par seconde ! Quand la fréquence double (880), on entend de nouveau un La, plus haut : c’est l’octave. Une jeune oreille entend à peu près de 20 à 20 000 hertz.',
      words: [['fréquence', 'le nombre de tremblements par seconde ; elle décide si un son est grave ou aigu'], ['hertz', 'l’unité de la fréquence : 440 hertz, c’est 440 tremblements par seconde']],
      qs: [
        Q('Pour faire un son aigu, il faut trembler…', 'très vite', ['très lentement', 'très fort'], 'Vite, c’est aigu ; lentement, c’est grave. Trembler fort change le volume, pas la hauteur.'),
        Q('Quelle note fait 440 tremblements par seconde ?', 'Le La', ['Le Do', 'Le Sol'], 'C’est le La du diapason, sur lequel tout l’orchestre s’accorde.'),
        Q('Une corde se met à trembler deux fois plus vite. On entend…', 'la même note, une octave plus haut', ['la même note, plus fort', 'la note juste après'], 'Doubler la fréquence fait monter d’une octave : 440 est un La, 880 aussi.'),
        Q('Que fait ce son ?', 'Il va vers le grave', ['Il va vers l’aigu', 'Il reste à la même hauteur'], 'Chaque note tremble deux fois moins vite que celle d’avant : on descend.', { hear: song(0.6, [part('piano', tune('A5 A4 A3 A2 A1:2'), 'des La', 0.8)]) }),
      ],
    },
    {
      id: 'qualites', title: 'Les quatre qualités d’un son',
      text: ['Pour décrire n’importe quel son, quatre mots suffisent. La *hauteur* : grave ou aigu. La *durée* : long ou court. L’*intensité* : doux ou fort. Le *timbre* : la couleur, ce qui fait qu’une flûte ne ressemble pas à un violon, même sur la même note.', 'Un compositeur est comme un cuisinier : il a ces quatre ingrédients, et il change les doses.'],
      demos: [demo('La phrase', song(0.32, [part('piano', PHRASE, 'la phrase', 0.7)])), ...CHANGES.map(([name, notes, instrument, vel]) => demo(`Autre : ${name.toLowerCase()}`, song(0.32, [part(instrument, notes, name.toLowerCase(), vel)])))],
      more: 'Sur une partition, l’intensité s’écrit en italien : p (piano) veut dire doux, f (forte) veut dire fort, et on les double pour aller plus loin : pp, ff. Le nom complet du piano est « piano-forte », parce qu’il sait jouer doux et fort. Le timbre, lui, vient des harmoniques : tu les trouveras dans la crypte du bourdon.',
      words: [['timbre', 'la couleur d’un son, qui permet de reconnaître un instrument ou une voix'], ['nuances', 'les différences d’intensité, de pp (très doux) à ff (très fort)']],
      qs: [whatChanged, whatChanged,
        Q('Une flûte et un violon jouent exactement la même note. Qu’est-ce qui te permet de les reconnaître ?', 'Le timbre', ['La hauteur', 'La durée'], 'Même hauteur, même durée, mais pas la même couleur : c’est le timbre.'),
        Q('Sur une partition, la lettre f (forte) parle…', 'de l’intensité', ['de la hauteur', 'du timbre'], 'Forte veut dire fort, en italien. C’est une nuance.')],
    },
    {
      id: 'gamme', title: 'La gamme et ses marches',
      text: ['Une *gamme* est un escalier de notes : Do, Ré, Mi, Fa, Sol, La, Si, et on retrouve Do. Mais toutes les marches n’ont pas la même hauteur ! Presque toutes font un *ton*. Deux sont plus petites : elles font un *demi-ton*.', 'La recette de la *gamme majeure* est : ton, ton, demi-ton, ton, ton, ton, demi-ton. Avec cette recette, on peut partir de n’importe quelle note.'],
      fig: () => stairsFig(),
      demos: [demo('La gamme de Do majeur', song(0.38, [part('piano', tune('C4 D4 E4 F4 G4 A4 B4 C5:2'), 'la gamme', 0.75)])), demo('Mi–Fa et Si–Do, les petites marches', song(0.5, [part('piano', tune('E4 F4 E4 F4:2 - B4 C5 B4 C5:2'), 'deux demi-tons', 0.75)])), demo('La même recette à partir de Sol', song(0.38, [part('piano', tune('G4 A4 B4 C5 D5 E5 F#5 G5:2'), 'Sol majeur, avec un Fa dièse', 0.75)]))],
      more: 'Pourquoi un Fa dièse en Sol majeur ? Parce que la recette demande un ton entre la sixième et la septième marche. De Mi à Fa, il n’y a qu’un demi-ton : on monte donc le Fa. C’est pour cela que certaines partitions commencent par des dièses ou des bémols : on appelle cela l’armure.',
      words: [['gamme', 'des notes rangées en escalier, du grave à l’aigu'], ['demi-ton', 'la plus petite marche du piano, d’une touche à sa voisine ; deux demi-tons font un ton'], ['armure', 'les dièses ou les bémols écrits au début de la portée, valables pour tout le morceau']],
      qs: [
        Q('Dans la gamme de Do, où sont les deux petites marches ?', 'Entre Mi et Fa, et entre Si et Do', ['Entre Do et Ré, et entre Sol et La', 'Entre Fa et Sol, et entre La et Si'], 'Sur un piano, il n’y a pas de touche noire entre Mi et Fa, ni entre Si et Do : ces touches sont voisines.', { fig: keysFig([]) }),
        inOrder('Range les notes en montant, à partir de Fa.', ['Fa', 'Sol', 'La', 'Si', 'Do'], 'Après Si, l’escalier recommence avec Do.'),
        Q('La recette de la gamme majeure commence par…', 'ton, ton, demi-ton', ['ton, demi-ton, ton', 'demi-ton, ton, ton'], 'Ton, ton, demi-ton : Do–Ré, Ré–Mi, Mi–Fa. Puis ton, ton, ton, demi-ton.'),
        byHand('Joue les quatre premières notes de la gamme de Sol majeur.', [67, 69, 70, 71, 72, 73, 74], [67, 69, 71, 72], 'Ton, ton, demi-ton : Sol, La, Si, Do.'),
      ],
    },
    {
      id: 'alterations', title: 'Dièses et bémols : douze notes en tout',
      text: ['Entre Do et Ré, il y a une touche noire. Vue de Do, c’est Do un peu plus haut : *Do dièse* (♯). Vue de Ré, c’est Ré un peu plus bas : *Ré bémol* (♭). Une seule touche, deux noms !', 'Avec les sept touches blanches et les cinq noires, il y a *douze notes* différentes. Ensuite, tout recommence, une octave plus haut.'],
      fig: () => keysFig({ 61: 'Do♯', 63: 'Ré♯', 66: 'Fa♯', 68: 'Sol♯', 70: 'La♯' }),
      demos: [demo('Les douze notes', song(0.24, [part('piano', tune('C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5:3'), 'la gamme chromatique', 0.7)])), demo('Fa, puis Fa dièse', song(0.6, [part('piano', tune('F4 F#4 F4 F#4:2'), 'un demi-ton', 0.75)]))],
      toy: { type: 'pads', text: 'Cherche les touches noires, puis monte les douze notes sans en oublier.', instrument: 'piano', midis: ALL },
      more: 'Deux notes qui ont la même touche mais pas le même nom sont dites enharmoniques. Le signe ♮ s’appelle le bécarre : il annule un dièse ou un bémol. Sur un violon, qui n’a pas de touches, certains musiciens jouent un Do♯ très légèrement différent d’un Ré♭.',
      words: [['dièse', 'le signe ♯ : la note monte d’un demi-ton'], ['bémol', 'le signe ♭ : la note descend d’un demi-ton'], ['chromatique', 'une gamme qui passe par les douze notes, demi-ton après demi-ton']],
      qs: [
        byHand('Joue Fa dièse.', ALL, [66], 'Fa dièse est la touche noire juste au-dessus de Fa.'),
        byHand('Joue Si bémol.', ALL, [70], 'Si bémol est la touche noire juste en dessous de Si. On peut aussi l’appeler La dièse.', { flats: true }),
        Q('Quel est l’autre nom de Do♯ ?', 'Ré♭', ['Do♭', 'Mi♭'], 'La touche noire entre Do et Ré : Do un peu plus haut, ou Ré un peu plus bas.'),
        Q('Combien de notes différentes y a-t-il avant de retrouver la première ?', '12', ['7', '8', '10'], 'Sept touches blanches et cinq noires : douze notes.', { keep: true }),
      ],
    },
    {
      id: 'portee', title: 'La portée, une échelle pour les notes',
      text: ['Une *portée* a cinq lignes. Plus une note est posée haut, plus elle est aiguë. Au début, une *clé* donne le nom d’une ligne : la clé de sol s’enroule autour de la ligne du Sol, et on compte à partir de là.', 'Les noms Ut, Ré, Mi, Fa, Sol, La viennent du début des vers d’un chant en latin. C’est un moine italien, *Guido d’Arezzo*, qui a eu l’idée de s’en servir pour apprendre à chanter, il y a environ mille ans.'],
      fig: () => staffOf(['E4', 'G4', 'B4', 'D5', 'F5'], ['Mi', 'Sol', 'Si', 'Ré', 'Fa']),
      demos: [demo('Mi Sol Si Ré Fa : les cinq lignes', song(0.55, [part('harpe', tune('E4 G4 B4 D5 F5:2'), 'les notes des lignes', 0.8)])), demo('Fa La Do Mi : les interlignes', song(0.55, [part('harpe', tune('F4 A4 C5 E5:2'), 'les notes des interlignes', 0.8)]))],
      more: 'Ut était difficile à chanter : au XVIIe siècle, on l’a peu à peu remplacé par Do. Le Si a été ajouté longtemps après Guido. Dans d’autres pays, on dit C, D, E, F, G, A, B. Il existe aussi une clé de fa, pour les sons graves, et des clés d’ut, comme celle de l’alto.',
      words: [['portée', 'les cinq lignes sur lesquelles on écrit la musique'], ['clé', 'le signe du début de la portée, qui donne le nom d’une ligne']],
      qs: [readNote, readNote,
        Q('À quoi sert la clé, au début de la portée ?', 'Elle donne le nom d’une ligne', ['Elle dit à quelle vitesse jouer', 'Elle dit quel instrument choisir'], 'La clé de sol montre où est le Sol. Toutes les autres notes se comptent à partir de lui.'),
        Q('D’où viennent les noms Ré, Mi, Fa, Sol, La ?', 'Du début des vers d’un chant en latin', ['Du nom de cinq musiciens', 'Des lettres de l’alphabet grec'], 'Guido d’Arezzo a pris la première syllabe de chaque demi-vers, vers l’an mille.')],
    },
  ],
  links: [['#/play/reading', 'S’entraîner à lire les notes'], ['#/piano', 'Essayer au piano libre'], ['#/adventure/cristal', 'Aventure : La grotte de cristal']],
  visit: { say: 'Un son, c’est quelque chose qui tremble. Plus ça tremble vite, plus c’est aigu.', ask: 'À votre avis, combien de fois par seconde tremble l’air quand on joue le La du diapason ?', reply: '440 fois ! Et le La d’au-dessus : deux fois plus, 880.', hear: ['vibration', 0] },
};

const WALTZ = tune('E4 G4 C5 | B4:2 G4 | F4 A4 D5 | C5:3');
const MARCH = tune('C4 G4 E4 G4 | F4 A4 G4:2 | C5 G4 A4 F4 | E4 D4 C4:2');
const beatOf = (n, bars, instrument = 'tambour') => drum(instrument, `X${'x'.repeat(n - 1)}`, 'les temps', { times: bars, vel: 0.55 });
const waltz = song(0.42, [part('piano', WALTZ, 'la mélodie', 0.75), harmony('C G Dm C', { len: 3, style: 'valse', vel: 0.3 }), beatOf(3, 4)], { bar: 3 });
const march = song(0.4, [part('flute', MARCH, 'la mélodie', 0.75), beatOf(2, 8, 'pirateTambour')], { bar: 2 });
const four = song(0.36, [part('piano', tune('G4:2 E4 G4 | A4 G4 E4:2 | F4:2 D4 F4 | E4 D4 C4:2'), 'la mélodie', 0.75), harmony('C C G C', { vel: 0.32 }), beatOf(4, 4)], { bar: 4 });
const SIX = 'C5 B4 A4 G4 A4 B4 C5:6';
const gig = song(0.2, [part('flute', tune(SIX), 'la mélodie', 0.75), drum('tambour', 'X--x--', 'deux grands temps', { times: 2, vel: 0.6 }), drum('charleston', 'x', 'six petites croches', { times: 12, vel: 0.5 })], { bar: 6 });
const three = song(0.2, [part('flute', tune(SIX), 'la même mélodie', 0.75), drum('tambour', 'X-x-x-', 'trois temps', { times: 2, vel: 0.6 }), drum('charleston', 'x', 'six petites croches', { times: 12, vel: 0.5 })], { bar: 6 });
const five = song(0.3, [part('piano', deg('dorien', 62, '1:2 3 5 4 | 3:2 1 2:2 | 1:2 3 5 7 | 5:3 4:2'), 'la mélodie', 0.7), drum('tambour', 'X--x-', 'trois, puis deux', { times: 4, vel: 0.6 })], { bar: 5 });
const seven = song(0.19, [part('concertina', deg('mixolydien', 62, '1 2 3 4 5 4 3 | 5 4 3 2 3:3 | 1 2 3 4 5 6 5 | 4 3 2 0 1:3'), 'la danse', 0.7), drum('tambour', 'X-x-x--', 'court, court, long', { times: 4, vel: 0.65 })], { bar: 7 });

const mesures = {
  id: 'mesures', quarter: 'fondations', name: 'Les mesures', room: 'La salle des horloges', color: '#e8894a',
  intro: 'Tic, tac… Dans cette salle, chaque horloge compte à sa façon : par deux, par trois, par cinq ! Laquelle marche comme ton cœur ?',
  savoirs: [
    {
      id: 'pulsation', title: 'La pulsation et le tempo',
      text: ['Quand tu tapes du pied en écoutant une chanson, tu as trouvé la *pulsation* : un battement régulier, comme un cœur. Elle continue même quand personne ne joue.', 'Sa vitesse s’appelle le *tempo*. On la compte en battements par minute, et on la raconte avec des mots italiens : *largo* (très lent), *andante* (en marchant), *allegro* (vif), *presto* (très rapide).'],
      demos: [demo('Andante', song(0.7, [part('piano', PHRASE, 'la mélodie', 0.7), beatOf(4, 2)], { bar: 4 })), demo('Presto', song(0.29, [part('piano', PHRASE, 'la même mélodie', 0.7), beatOf(4, 2)], { bar: 4 }))],
      toy: { type: 'tempo', text: 'Déplace le curseur. À quelle vitesse marches-tu ? À quelle vitesse bat ton cœur ?', bpm: 84 },
      more: 'Le métronome, qui bat la pulsation à la vitesse qu’on veut, a été breveté en 1815 par Johann Nepomuk Maelzel. Beethoven l’a tout de suite adopté. Accélérer peu à peu se dit accelerando, ralentir rallentando, et jouer avec la vitesse comme avec un élastique, rubato.',
      words: [['pulsation', 'le battement régulier sur lequel on tape du pied'], ['tempo', 'la vitesse de la pulsation'], ['rubato', 'jouer en ralentissant et en accélérant un peu, pour rendre la musique souple']],
      qs: [
        inOrder('Range ces tempos, du plus lent au plus rapide.', ['Largo', 'Andante', 'Allegro', 'Presto'], 'Très lent, en marchant, vif, très rapide.'),
        Q('À 60 battements par minute, combien de temps dure un battement ?', 'Une seconde', ['Une demi-seconde', 'Une minute'], 'Il y a 60 secondes dans une minute : un battement par seconde.'),
        Q('Que fait la pulsation, dans cet extrait ?', 'Elle accélère', ['Elle ralentit', 'Elle ne change pas'], 'Les battements se rapprochent : c’est un accelerando.', { hear: song(0.5, [{ ...drum('tambour', 'Xxxx', 'la pulsation', { times: 4 }), notes: bend(drum('tambour', 'Xxxx', '', { times: 4 }).notes, 1.2, 0.35) }]) }),
        Q('Que fait la pulsation, dans cet extrait ?', 'Elle ralentit', ['Elle accélère', 'Elle ne change pas'], 'Les battements s’éloignent : c’est un rallentando.', { hear: song(0.5, [{ ...drum('tambour', 'Xxxx', 'la pulsation', { times: 4 }), notes: bend(drum('tambour', 'Xxxx', '', { times: 4 }).notes, 0.4, 1.5) }]) }),
        Q('« Allegro » veut dire…', 'vif', ['lent', 'triste'], 'En italien, allegro veut même dire gai, joyeux.'),
      ],
    },
    {
      id: 'temps-forts', title: 'À deux, à trois, à quatre temps',
      text: ['Toutes les pulsations n’ont pas le même poids. Certaines sont plus appuyées : ce sont les *temps forts*. D’un temps fort au suivant, il y a une *mesure*.', 'Un fort, un léger : c’est une marche, à deux temps. Un fort, deux légers : c’est une valse, à trois temps. Un fort, trois légers : c’est la mesure à quatre temps, la plus courante dans les chansons d’aujourd’hui.'],
      fig: () => beatsFig([['la marche', 'Xx|Xx|Xx', '#ff8a4c'], ['la valse', 'Xxx|Xxx', '#8f78f5'], ['la chanson', 'Xxxx|Xxxx', '#2fb98a']]),
      demos: [demo('Une marche, à deux temps', march), demo('Une valse, à trois temps', waltz), demo('Une chanson, à quatre temps', four)],
      more: 'Pour trouver la mesure, écoute la basse et le changement d’accord : ils tombent presque toujours sur le premier temps. Dans une mesure à quatre temps, le troisième est aussi un peu appuyé. Le rock et le jazz s’amusent à faire l’inverse : ils claquent des mains sur deux et quatre.',
      words: [['mesure', 'un petit groupe de temps, qui commence par un temps fort'], ['temps fort', 'le temps le plus appuyé de la mesure : le premier']],
      qs: [
        Q('Compte bien : à combien de temps est ce morceau ?', 'À trois temps', ['À deux temps', 'À cinq temps'], 'POUM tchi tchi, POUM tchi tchi : c’est une valse.', { hear: waltz }),
        Q('Compte bien : à combien de temps est ce morceau ?', 'À deux temps', ['À trois temps', 'À cinq temps'], 'Gauche, droite, gauche, droite : on peut marcher dessus.', { hear: march }),
        Q('Dans une mesure, le temps le plus fort est…', 'le premier', ['le deuxième', 'le dernier'], 'C’est lui qui annonce : une nouvelle mesure commence !'),
        Q('Quelle danse est à trois temps ?', 'La valse', ['La marche', 'Le rock'], 'Un, deux, trois, un, deux, trois : la valse tourne.'),
      ],
    },
    {
      id: 'chiffres', title: 'Le secret des deux chiffres',
      text: ['Au début d’une partition, deux chiffres sont posés l’un sur l’autre. Ce n’est pas un calcul, c’est un mode d’emploi !', 'Celui *du haut* compte les temps de la mesure. Celui *du bas* dit avec quelle note on compte : 2 pour la blanche, 4 pour la noire, 8 pour la croche. Donc trois-quatre veut dire : trois noires dans chaque mesure.'],
      fig: () => signFig('3', '4', 'trois temps par mesure', 'chaque temps est une noire'),
      demos: [demo('Trois-quatre : trois noires', waltz), demo('Quatre-quatre : quatre noires', four)],
      more: 'Pourquoi 4 pour la noire ? Parce qu’il faut quatre noires pour faire une ronde. Il faut deux blanches, donc 2, et huit croches, donc 8. À la place de quatre-quatre, on voit souvent un C. Ce n’est pas une lettre : c’est un cercle ouvert, hérité du Moyen Âge, où le cercle fermé voulait dire trois temps.',
      words: [['chiffres indicateurs', 'les deux nombres du début de la partition : combien de temps, et quelle note vaut un temps']],
      qs: [
        fillBar('Complète cette mesure à trois-quatre.', ['3', '4'], 3, ['noire'], 'Trois temps d’une noire : avec la noire déjà posée, il manquait deux temps.'),
        fillBar('Complète cette mesure à quatre-quatre.', ['4', '4'], 4, ['blanche', 'croche'], 'Quatre noires en tout. La blanche et la croche en font deux et demie : il en manquait une et demie.'),
        fillBar('Complète cette mesure à deux-quatre.', ['2', '4'], 2, ['croche'], 'Deux noires en tout. Avec une croche déjà posée, il manquait un temps et demi.'),
        Q('Dans trois-quatre, que dit le chiffre du haut ?', 'Il y a trois temps dans la mesure', ['Il faut jouer trois fois', 'Il y a trois notes dans la mesure'], 'Trois temps, mais autant de notes qu’on veut : une seule longue, ou six courtes.', { fig: signFig('3', '4', '?', 'chaque temps est une noire') }),
        Q('Le chiffre du bas est 8. De quelle note parle-t-il ?', 'De la croche', ['De la noire', 'De la ronde'], 'Il faut huit croches pour faire une ronde : le 8 est le chiffre de la croche.'),
      ],
    },
    {
      id: 'six-huit', title: 'Binaire ou ternaire ?',
      text: ['Un temps peut se couper en deux : ti-ti, ti-ti. C’est *binaire*, comme une marche. Il peut aussi se couper en trois : ti-ta-ta, ti-ta-ta. C’est *ternaire*, comme un galop ou une berceuse.', 'Dans six-huit, il y a six croches, mais on ne sent que *deux grands temps*, qui se balancent. Dans trois-quatre, il y a aussi six croches, mais elles vont par deux : on sent trois temps. Même durée, pas du tout la même danse !'],
      fig: () => beatsFig([['trois-quatre', 'X.x.x.', '#8f78f5'], ['six-huit', 'X..x..', '#ff8a4c'], ['les croches', 'xxxxxx', '#2fb98a']]),
      demos: [demo('Six-huit : deux fois trois', gig), demo('Trois-quatre : trois fois deux', three)],
      more: 'On reconnaît les mesures ternaires à leur chiffre du haut : 6, 9 ou 12. Il compte les croches, et chaque temps en contient trois. La gigue irlandaise et beaucoup de berceuses sont en six-huit. Certains compositeurs font exprès de passer de l’une à l’autre : on entend alors la danse basculer.',
      words: [['binaire', 'chaque temps se coupe en deux'], ['ternaire', 'chaque temps se coupe en trois']],
      qs: [
        Q('Écoute le tambour : comment les six croches sont-elles rangées ?', 'Deux groupes de trois : six-huit', ['Trois groupes de deux : trois-quatre', 'Un groupe de cinq et une toute seule'], 'POUM ti ta poum ti ta : deux grands temps qui se balancent.', { hear: gig }),
        Q('Écoute le tambour : comment les six croches sont-elles rangées ?', 'Trois groupes de deux : trois-quatre', ['Deux groupes de trois : six-huit', 'Six groupes d’une seule'], 'POUM ti poum ti poum ti : trois temps.', { hear: three }),
        Q('Dans une mesure à six-huit, combien de grands temps sent-on ?', '2', ['3', '6', '8'], 'Six croches, rangées par trois : cela fait deux grands temps.', { keep: true }),
        Q('« Ternaire » veut dire que chaque temps se coupe en…', 'trois', ['deux', 'quatre'], 'Ternaire, comme trois. Binaire, comme deux.'),
      ],
    },
    {
      id: 'boiteuses', title: 'Les mesures qui boitent',
      text: ['Et si on comptait jusqu’à cinq ? Ou jusqu’à sept ? Ces mesures ont l’air de trébucher, et c’est ça qui est drôle. On les appelle *asymétriques*.', 'Le secret : ne compte pas jusqu’à sept, compte des pas ! Sept, c’est *deux plus deux plus trois* : court, court, long. Dans les Balkans, des villages entiers dansent dessus sans réfléchir.'],
      fig: () => beatsFig([['cinq', 'X..x.|X..x.', '#ff8a4c'], ['sept', 'X.x.x..|X.x.x..', '#8f78f5']]),
      demos: [demo('Cinq : trois et deux', five), demo('Sept : court, court, long', seven)],
      more: 'En turc, ce genre de rythme s’appelle aksak, « boiteux ». La ratchenitsa, une danse bulgare, est en sept : 2 + 2 + 3. Le compositeur Béla Bartók, qui collectionnait les musiques de villages, s’en est beaucoup inspiré. Le plus important n’est pas le total, mais la façon de le découper : 2 + 2 + 3 ne se danse pas comme 3 + 2 + 2.',
      words: [['asymétrique', 'une mesure faite de groupes inégaux, comme 3 + 2 ou 2 + 2 + 3'], ['aksak', 'mot turc qui veut dire « boiteux », pour les rythmes à groupes inégaux']],
      qs: [
        Q('Comment les danseurs comptent-ils un sept ?', 'Deux, plus deux, plus trois', ['Sept coups tous pareils', 'Quatre, plus quatre'], 'Court, court, long : trois pas seulement, au lieu de sept.'),
        Q('Écoute les pas : cette mesure a combien de petits temps ?', '7', ['4', '5', '6'], 'Court, court, long : 2 + 2 + 3 font sept.', { hear: seven, keep: true }),
        Q('Écoute les pas : combien y a-t-il de petits temps dans cette mesure ?', '5', ['4', '6', '7'], 'Long, court : 3 + 2 font cinq.', { hear: five, keep: true }),
        Q('Quelle addition donne une mesure asymétrique ?', '3 + 2', ['2 + 2', '3 + 3'], 'Les groupes sont inégaux : un long et un court.'),
      ],
    },
  ],
  links: [['#/rhythm', 'Taper avec les jeux de rythme'], ['#/adventure/squelettes', 'Aventure : la valse du bal des squelettes'], ['#/piece/petzold-menuet-sol', 'Écouter un menuet, à trois temps']],
  visit: { say: 'Pour trouver la mesure, on cherche le temps fort, et on compte jusqu’au suivant.', ask: 'Cette musique, elle est à combien de temps ?', reply: 'À trois temps : c’est une valse !', hear: ['temps-forts', 1] },
};

const poly = (a, b) => song(0.22, [drum('djembe', a, 'la main droite', { times: 4, vel: 0.7 }), drum('gankogui', b, 'la main gauche', { times: 4, vel: 0.55 })], { bar: 6 });
const CLAVE = 'X--X--X---X-X---';
const groove = (pattern, name, pulse, instrument = 'mains', times = 4) => song(pulse, [drum(instrument, pattern, name, { times, vel: 1 }), drum('tambour', `X${'-'.repeat(3)}x${'-'.repeat(3)}`, 'la pulsation', { times: (pattern.length * times) / 8, vel: 0.35 })], { bar: 8 });
const TRAVEL = [['la clave', CLAVE, 0.14, 'pirateSabot', 2], ['la habanera', 'X--xx-x-', 0.17, 'mains', 4], ['le maqsoum', 'Xx-xX-x-', 0.2, 'djembe', 4]];

const rythmes = {
  id: 'rythmes', quarter: 'fondations', name: 'Les rythmes', room: 'L’atelier des tambours', color: '#d8605a',
  intro: 'Attention aux oreilles ! Ici, on découpe le temps en rondelles : des longues, des courtes, et même des rondelles de silence.',
  savoirs: [
    {
      id: 'valeurs', title: 'Longues et courtes',
      text: ['La forme d’une note dit combien de temps elle dure. Une *ronde* dure quatre temps, une *blanche* deux, une *noire* un seul, une *croche* un demi.', 'Chaque note vaut la moitié de celle d’avant : une ronde se partage en deux blanches, chaque blanche en deux noires, chaque noire en deux croches. Comme un gâteau qu’on coupe toujours en deux.'],
      fig: valueTree,
      demos: [demo('Ronde, blanches, noires, croches', song(0.5, [part('piano', tune('G4:4 | G4:2 G4:2 | G4 G4 G4 G4 | G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 | G4:2'), 'les notes', 0.7), drum('tambour', 'Xxxx', 'la pulsation', { times: 4, vel: 0.4 })], { bar: 4 }))],
      more: 'On peut continuer : la croche se coupe en deux doubles croches, puis en triples, en quadruples… En Angleterre, la blanche s’appelle minim, « la toute petite » : quand on l’a inventée, au Moyen Âge, c’était la note la plus courte de toutes ! Depuis, on en a inventé de bien plus rapides.',
      words: [['ronde', 'une note qui dure quatre noires'], ['blanche', 'une note qui dure deux noires'], ['noire', 'la note qui vaut souvent un temps'], ['croche', 'une note qui dure la moitié d’une noire']],
      qs: [
        inOrder('Range ces notes, de la plus longue à la plus courte.', ['Ronde', 'Blanche', 'Noire', 'Croche'], 'Chacune dure la moitié de celle d’avant.'),
        Q('Combien de croches faut-il pour remplir une blanche ?', '4', ['2', '3', '8'], 'Une blanche fait deux noires, et chaque noire fait deux croches.', { keep: true }),
        Q('Comment s’appelle cette note ?', 'Une blanche', ['Une noire', 'Une ronde'], 'Une tête vide avec une queue : c’est la blanche. La ronde n’a pas de queue.', { fig: noteSign('blanche', 70) }),
        Q('Combien de temps dure une ronde, quand la noire vaut un temps ?', '4 temps', ['1 temps', '2 temps', '3 temps'], 'Une ronde fait deux blanches, donc quatre noires.', { keep: true }),
      ],
    },
    {
      id: 'silences', title: 'Les silences et le point',
      text: ['Le silence aussi s’écrit ! Chaque note a son silence jumeau, qui dure autant qu’elle : la *pause* pour la ronde, la *demi-pause* pour la blanche, le *soupir* pour la noire, le *demi-soupir* pour la croche.', 'Et un petit *point* après une note lui ajoute la moitié de sa durée : une blanche pointée dure deux temps, plus un : trois temps. Juste ce qu’il faut pour une valse.'],
      fig: () => signsFig(['pause', 'demi-pause', 'soupir', 'demi-soupir', 'blanche pointée']),
      demos: [demo('La mélodie sans silences', song(0.4, [part('luth', tune('D4 F4 A4 G4 F4 E4 D4:2'), 'la mélodie', 0.8), drum('tambour', 'Xxxx', 'la pulsation', { times: 2, vel: 0.35 })], { bar: 4 })), demo('Avec des soupirs, elle respire', song(0.4, [part('luth', tune('D4 F4 - A4 G4 - E4 D4'), 'la mélodie', 0.8), drum('tambour', 'Xxxx', 'la pulsation', { times: 2, vel: 0.35 })], { bar: 4 })), demo('Des notes pointées', song(0.4, [part('luth', tune('D4:1.5 F4:0.5 A4:1.5 G4:0.5 F4:1.5 E4:0.5 D4:2'), 'long-court, long-court', 0.8), drum('tambour', 'Xxxx', 'la pulsation', { times: 2, vel: 0.35 })], { bar: 4 }))],
      more: 'Pour ne pas confondre la pause et la demi-pause : la pause pend sous sa ligne, la demi-pause est assise dessus. Les notes pointées donnent un pas décidé : on les entend beaucoup dans les marches et les hymnes.',
      words: [['soupir', 'un silence qui dure autant qu’une noire'], ['note pointée', 'une note suivie d’un point : elle dure la moitié en plus']],
      qs: [
        Q('Combien de temps dure une blanche pointée ?', '3 temps', ['2 temps', '4 temps', '5 temps'], 'Deux temps, plus la moitié de deux : trois.', { fig: noteSign('blanche pointée', 70), keep: true }),
        Q('Le soupir est un silence qui dure autant…', 'qu’une noire', ['qu’une ronde', 'qu’une croche'], 'Le temps d’un petit soupir : un temps.', { fig: noteSign('soupir', 70) }),
        fillBar('Complète cette mesure à trois-quatre qui commence par un silence.', ['3', '4'], 3, ['soupir'], 'Le soupir compte pour une noire : il manquait deux temps. Le silence a sa place dans la mesure !'),
        Q('Que se passe-t-il dans ce rythme ?', 'Des notes longues et courtes alternent : elles sont pointées', ['Toutes les notes durent pareil : rien ne dépasse', 'Il y a surtout du silence : on compte les pauses'], 'Looong-court, looong-court : une noire pointée, puis une croche.', { hear: song(0.42, [part('luth', tune('A4:1.5 G4:0.5 F4:1.5 G4:0.5 A4:1.5 B4:0.5 C5:2'), 'la mélodie', 0.8), drum('tambour', 'Xxxx', 'la pulsation', { times: 2, vel: 0.4 })]) }),
      ],
    },
    {
      id: 'syncope', title: 'Jouer à côté : contretemps et syncope',
      text: ['Si tu tapes entre les pulsations, tu joues à *contretemps* : poum-TCHAC, poum-TCHAC. On a tout de suite envie de bouger.', 'La *syncope* est encore plus coquine : une note commence entre deux temps, et tient par-dessus le temps suivant. L’oreille attend un appui, et il n’arrive pas ! Le ragtime, le jazz, la salsa et le funk adorent ça.'],
      fig: () => beatsFig([['pulsation', 'X.x.x.x.', '#b9b2cc'], ['contretemps', '.X.X.X.X', '#ff8a4c'], ['syncope', 'X..X..X.', '#8f78f5']]),
      demos: [demo('Sur le temps', song(0.26, [part('piano', tune('C4:2 E4:2 G4:2 E4:2 F4:2 D4:2 C4:4'), 'la mélodie', 0.75), drum('tambour', 'X-', 'la pulsation', { times: 8, vel: 0.45 })], { bar: 8 })), demo('La même, syncopée', song(0.26, [part('piano', tune('C4 E4:2 G4:2 E4:2 F4 - D4:2 C4:5'), 'la mélodie', 0.75), drum('tambour', 'X-', 'la pulsation', { times: 8, vel: 0.45 })], { bar: 8 })), demo('Le contretemps', song(0.26, [drum('tambour', 'X-', 'la pulsation', { times: 8, vel: 0.6 }), drum('mains', '-X', 'le contretemps', { times: 8, vel: 1 })], { bar: 8 }))],
      more: 'Le reggae fait tenir toute une chanson sur le contretemps de la guitare. La syncope, elle, joue avec ce que ton cerveau prévoit : il devine sans cesse où sera le prochain temps fort, et un petit décalage lui fait une surprise agréable. Trop de syncopes, et il est perdu ; pas du tout, et il s’ennuie.',
      words: [['contretemps', 'jouer entre les pulsations, là où l’on ne tape pas du pied'], ['syncope', 'une note qui commence sur un temps faible et tient sur le temps fort']],
      qs: [
        Q('Où tombent les mains, dans cet extrait ?', 'Entre les pulsations : à contretemps', ['Exactement sur les pulsations', 'Au hasard'], 'Poum-TCHAC, poum-TCHAC : les mains répondent au tambour.', { hear: song(0.28, [drum('tambour', 'X-', 'la pulsation', { times: 8, vel: 0.6 }), drum('mains', '-X', 'les mains', { times: 8, vel: 1 })]) }),
        Q('Où tombent les mains, dans cet extrait ?', 'Exactement sur les pulsations', ['Entre les pulsations : à contretemps', 'Au hasard'], 'Les mains et le tambour tombent ensemble.', { hear: song(0.28, [drum('tambour', 'X-', 'la pulsation', { times: 8, vel: 0.6 }), drum('mains', 'X-', 'les mains', { times: 8, vel: 1 })]) }),
        Q('Une syncope, c’est une note…', 'qui commence entre deux temps et tient par-dessus le suivant', ['qui tombe sur le premier temps, plus forte que les autres', 'qui dure exactement un temps, ni plus ni moins'], 'Elle avale le temps fort. L’oreille est surprise.'),
      ],
    },
    {
      id: 'polyrythmie', title: 'Deux vitesses à la fois',
      text: ['Un *triolet*, ce sont trois notes dans le temps de deux. Joue un triolet de la main droite pendant que la gauche joue deux notes égales : te voilà avec un *trois contre deux*, la plus célèbre des *polyrythmies*.', 'Les deux mains partent ensemble, se séparent, et se retrouvent. On peut le dire avec les mots : « pas dif-fi-cile ».'],
      fig: () => beatsFig([['trois', 'X.x.x.', '#ff8a4c'], ['deux', 'X..x..', '#8f78f5']]),
      demos: [demo('Trois contre deux', poly('X-x-x-', 'X--x--')), demo('Quatre contre trois', song(0.15, [drum('djembe', 'X--x--x--x--', 'quatre', { times: 3, vel: 0.7 }), drum('gankogui', 'X---x---x---', 'trois', { times: 3, vel: 0.55 })], { bar: 12 })), demo('Un triolet dans une mélodie', song(0.24, [part('piano', tune('C5:3 B4:3 A4:2 G4:2 A4:2 G4:6'), 'la mélodie', 0.75), drum('tambour', 'X--', 'la pulsation', { times: 6, vel: 0.4 })], { bar: 6 }))],
      toy: { type: 'couches', text: 'Allume deux rythmes, puis trois. Quand tombent-ils ensemble ?', pulse: 0.17, steps: 12, start: [0], loops: [{ name: 'Tous les 6', instrument: 'djembe', notes: tune('G2 -:5'), vel: 0.8 }, { name: 'Tous les 4', instrument: 'gankogui', notes: tune('A2 -:3'), vel: 0.5 }, { name: 'Tous les 3', instrument: 'mains', notes: tune('A2 -:2'), vel: 0.96 }] },
      more: 'Dans beaucoup de musiques d’Afrique de l’Ouest et d’Afrique centrale, plusieurs rythmes différents tournent ensemble, et l’oreille peut choisir lequel suivre. Pour savoir quand deux rythmes se retrouvent, cherche le plus petit nombre qui est à la fois dans la table de l’un et dans celle de l’autre : pour 3 et 4, c’est 12.',
      words: [['triolet', 'trois notes jouées dans le temps de deux'], ['polyrythmie', 'plusieurs rythmes différents joués en même temps']],
      qs: [
        Q('Un triolet, c’est…', 'trois notes dans le temps de deux', ['trois notes de suite, à n’importe quelle vitesse', 'deux notes dans le temps de trois'], 'On serre un peu les notes pour en faire tenir trois.'),
        Q('Un tambour frappe tous les 3 temps, un autre tous les 4. Ils commencent ensemble. Dans combien de temps se retrouvent-ils pour la première fois ?', '12 temps', ['7 temps', '8 temps', '24 temps'], '3, 6, 9, 12… et 4, 8, 12 : le premier nombre commun est douze.', { keep: true }),
        Q('Qu’entends-tu ?', 'Trois contre deux', ['Les deux mains jouent pareil', 'Un seul tambour'], '« Pas dif-fi-cile » : les deux mains ne se retrouvent qu’au début.', { hear: poly('X-x-x-', 'X--x--') }),
      ],
    },
    {
      id: 'voyageurs', title: 'Des rythmes voyageurs',
      text: ['Certains rythmes sont si célèbres qu’ils ont un nom. On les répète du début à la fin, et toute la musique s’appuie dessus. La *clave* est la clé de la musique cubaine : cinq coups, trois d’un côté, deux de l’autre.', 'La *habanera* a voyagé de Cuba jusqu’à l’opéra Carmen, de Bizet. Et le *maqsoum* fait danser l’Égypte. Ferme les yeux : chaque rythme a son pas.'],
      demos: TRAVEL.map(([name, pattern, pulse, instrument, times]) => demo(`${name[0].toUpperCase()}${name.slice(1)}`, groove(pattern, name, pulse, instrument, times))),
      more: 'La habanera est née à Cuba de la rencontre entre des danses venues d’Europe et des rythmes venus d’Afrique. On retrouve sa forme, un peu changée, dans le tango argentin et, plus simple encore, dans beaucoup de chansons d’aujourd’hui. Un motif qu’on répète ainsi s’appelle un ostinato : le mot italien veut dire « obstiné ».',
      words: [['clave', 'le rythme de cinq coups qui guide la musique cubaine, et les deux bâtons qui le jouent'], ['ostinato', 'un motif répété sans s’arrêter ; « obstiné » en italien']],
      qs: [
        Q('Combien de coups y a-t-il dans la clave ?', '5', ['3', '4', '7'], 'Trois d’un côté, deux de l’autre : cinq.', { keep: true, hear: groove(CLAVE, 'la clave', 0.16, 'pirateSabot', 2) }),
        Q('« Ostinato » veut dire…', 'obstiné : le motif se répète sans arrêt', ['pressé : le motif accélère à chaque tour', 'joué par un seul instrument'], 'Comme quelqu’un de têtu, il redit toujours la même chose.'),
        () => { const [name, pattern, pulse, instrument, times] = any(TRAVEL); return Q('Quel rythme voyageur reconnais-tu ?', name[0].toUpperCase() + name.slice(1), TRAVEL.map((t) => t[0]).filter((x) => x !== name).map((x) => x[0].toUpperCase() + x.slice(1)), 'Tu peux le réécouter dans la salle, à côté des deux autres.', { hear: groove(pattern, name, pulse, instrument, times) }); },
        Q('Dans quel opéra entend-on une célèbre habanera ?', 'Carmen, de Bizet', ['La Flûte enchantée, de Mozart', 'L’Orfeo, de Monteverdi'], 'Le rythme est né à Cuba, et Bizet l’a mis dans son opéra en 1875.'),
      ],
    },
  ],
  links: [['#/rhythm', 'Taper ces rythmes en boucle'], ['#/adventure/egypte', 'Aventure : le maqsoum des ânes du Nil'], ['#/adventure/afrique', 'Aventure : trois contre deux dans la lagune']],
  visit: { say: 'Chaque note vaut la moitié de la précédente : ronde, blanche, noire, croche. Et le silence s’écrit aussi !', ask: 'Tapez dans vos mains entre les coups du tambour. Vous y arrivez ?', reply: 'Bravo, c’était un contretemps !', hear: ['syncope', 2] },
};

export default [son, mesures, rythmes];
export { four, march, waltz };
