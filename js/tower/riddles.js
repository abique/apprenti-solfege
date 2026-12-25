// Le sommet : huit énigmes, puis la dernière porte. Elles mélangent tous les étages, et demandent de réfléchir autant que d'écouter.
// Aucune ne bloque : trois indices attendent, on peut essayer autant qu'on veut, dans l'ordre qu'on veut.
// Une énigme : { id, name, color, story, hints: [3], gift: [note, ce qu'elle dit], after, question }
import { any, deg, drum, harmony, inOrder, join, late, part, Q, shift, song, tune } from './write.js';
import { CELL_ADD, FIVE, SEVEN } from './extracts.js';

const CANON = tune('D5 E5 F5 D5 | A5:2 F5:2 | F5 E5 D5 F5 | A4:2 D5:2');
const canon = song(0.38, [part('sheng', join(CANON, CANON), 'la première voix', 0.5), part('piano', late(join(CANON, CANON), 4), 'la deuxième voix', 0.6)], { bar: 4 });
const step = tune('C4 E4 D4 G4');
const climb = song(0.3, [part('pipa', tune('C4 E4 D4 G4 | D4 F4 E4 A4 | E4 G4 F4 B4 | F4 A4 G4 C5 | C5:4'), 'un motif qui grimpe', 0.8)], { bar: 4 });
const broken = song(0.42, [part('violon', tune('G4:2 C5:2 | A4:2 F4:2 | B4:2 D5:2 | C5:4'), 'la mélodie', 0.5), harmony('C F G7 Am', { vel: 0.42 })], { bar: 4 });
const BRIDGE = song(0.5, [harmony('C Am F Dm G7 C', { len: 3, vel: 0.46 })], { bar: 3 });
const BELLS = song(0.24, [drum('gankogui', 'X---', 'tous les 4 temps', { times: 9, vel: 0.5 }), drum('djembe', 'X-----', 'tous les 6 temps', { times: 6, vel: 0.7 }), { ...drum('taiko', 'X--------', 'tous les 9 temps', { times: 4, vel: 0.8 }) }, drum('gankogui', `${'-'.repeat(36)}X`, 'ensemble !', { vel: 1 })]);
const SECRET = tune('D4 E4 F4 A4 G4 D4:2');

const GUARDS = [
  { hear: song(0.28, [part('bansuri', deg('dorien', 62, '1:2 3 4 5 | 7:3 5:2 | 4:2 3 4 2 | 1:5'), 'la mélodie', 0.7), drum('tambour', 'X--x-', 'trois, puis deux', { times: 4, vel: 0.55 })], { bar: 5, drone: [{ midis: [38, 45], vel: 0.55 }] }),
    good: 'La mesure a cinq temps, et une note ne s’arrête jamais.', bad: ['La mesure a quatre temps, et une note ne s’arrête jamais.', 'La mesure a cinq temps, et il n’y a aucun bourdon.', 'Les accords changent à chaque mesure.'],
    why: 'Long, court : 3 + 2 font cinq. Et sous la mélodie, un bourdon tient Ré et La.' },
  { hear: song(0.38, [part('concertina', tune('G4 B4 D5 | C5:2 A4 | F#4 A4 C5 | B4:3 | G4 B4 D5 | E5:2 C5 | A4 D5 F#4 | G4:3'), 'la mélodie', 0.6), harmony('G Am D7 G G C D7 G', { len: 3, style: 'valse', vel: 0.32 })], { bar: 3 }),
    good: 'Trois temps, en majeur, et ça finit sur la maison.', bad: ['Trois temps, en mineur, et ça finit sur la maison.', 'Deux temps, en majeur, et ça finit sur la maison.', 'Trois temps, en majeur, et la fin reste en l’air.'],
    why: 'POUM tchi tchi : une valse. En Sol majeur, elle se pose sur Sol.' },
  { hear: song(0.4, [part('flute', join(tune('A4 C5 D5 E5 | D5 C5 D5:2'), late(tune('A4 C5 D5 E5 | D5 C5 D5:2'), 8)), 'la première voix', 0.65), part('erhu', late(join(tune('G5 E5 D5 E5 | C5 D5 A4:2'), late(tune('G5 E5 D5 E5 | C5 D5 A4:2'), 8)), 8), 'la deuxième voix', 0.55)], { bar: 8 }),
    good: 'Une voix appelle, l’autre répond autre chose.', bad: ['Les deux voix jouent la même mélodie, décalées : un canon.', 'Les deux voix jouent toujours en même temps.', 'La deuxième voix joue le même motif à l’envers.'],
    why: 'Quand l’une joue, l’autre se tait : c’est un appel et une réponse.' },
];

export const RIDDLES = [
  {
    id: 'serrure', name: 'La serrure des nombres', color: '#5b9bd5',
    story: 'Quatre roues, quatre chiffres. Chaque indice en cache un.',
    hints: ['La danse fait court, court, long. Compte les petits temps, pas les pas !', 'Un intervalle et son renversement font toujours neuf, à eux deux.', 'La blanche pointée vaut trois noires. Et sur le cycle des quintes : Do, Sol, Ré, La.'],
    gift: ['Do', 60, 'Je suis la maison. C’est moi qui ouvre.'],
    after: 'Sept temps, une quinte, six croches, trois dièses : 7-5-6-3 !',
    question: { ask: 'Trouve le code.', code: '7563', clues: [
      { text: 'Combien de petits temps y a-t-il dans une mesure de cette danse ?', hear: SEVEN },
      { text: 'Quel numéro porte une quarte, une fois renversée ?' },
      { text: 'Combien de croches dure une blanche pointée ?' },
      { text: 'Combien de dièses y a-t-il à la clé, en La majeur ?' }] },
  },
  {
    id: 'chemin', name: 'Le chemin des intervalles', color: '#9b83ff',
    story: 'Le plancher est un clavier. Une seule note de travers, et il faut repartir du bord.',
    hints: ['Une quinte juste fait sept demi-tons, une quarte juste cinq.', 'Une tierce mineure fait trois demi-tons, une tierce majeure quatre.', 'Le chemin commence par Do, Sol, Mi, La…'],
    gift: ['Mi', 64, 'Je suis la tierce de la maison. Je la suis tout de suite.'],
    after: 'Do, Sol, Mi, La, Sol, Si, Do : tu as traversé !',
    question: { ask: 'Pars du Do grave. Monte d’une quinte juste. Descends d’une tierce mineure. Monte d’une quarte juste. Descends d’une seconde majeure. Monte d’une tierce majeure. Monte d’un demi-ton.', pads: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72], want: [60, 67, 64, 69, 67, 71, 72], instrument: 'cristal' },
  },
  {
    id: 'cloches', name: 'Les trois cloches', color: '#e8894a',
    story: 'Trois cloches viennent de sonner ensemble. Quand recommenceront-elles ?',
    hints: ['Commence par deux cloches : tous les 4 temps et tous les 6 temps. Elles se retrouvent au bout de 12.', 'Il faut maintenant un nombre qui soit dans la table de 12 et dans celle de 9.', '12, 24… et le suivant ?'],
    gift: ['Sol', 67, 'J’ai un jumeau. Entre lui et moi, il n’y a qu’une seule note.'],
    after: '36 est le premier nombre à la fois dans les tables de 4, de 6 et de 9.',
    question: { ask: 'Une cloche sonne tous les 4 temps, une autre tous les 6, la dernière tous les 9.', code: '36', clues: [{ text: 'Au bout de combien de temps sonnent-elles de nouveau toutes les trois ensemble ?', hear: BELLS }] },
  },
  {
    id: 'gardes', name: 'Les quatre gardes', color: '#c65fa0',
    story: 'Quatre gardes ont écouté la même musique. Trois se trompent. Un seul dit vrai.',
    hints: ['Écoute d’abord le temps fort, et compte jusqu’au suivant.', 'Écoute ensuite en dessous : une note qui ne bouge pas, ou des accords qui changent ?', 'Une seule erreur suffit pour éliminer un garde. Et s’il y a deux voix : jouent-elles ensemble, ou chacune à son tour ?'],
    gift: ['La', 69, 'De chaque côté de moi, il y a un Sol.'],
    after: null,
    question: () => { const g = any(GUARDS); return Q('Quel garde dit la vérité ?', g.good, g.bad, g.why, { hear: g.hear }); },
  },
  {
    id: 'portraits', name: 'Les cinq portraits', color: '#34c995',
    story: 'Cinq musiques, cinq portraits. Accroche chaque nom à son tableau.',
    hints: ['Commence par le plus facile : dans l’une d’elles, on compte jusqu’à cinq.', 'Le canon a deux voix qui se courent après. Le motif additif gagne une note à chaque tour.', 'La cadence rompue fait croire que c’est fini, mais l’arrivée est mineure. La marche grimpe.'],
    gift: ['Sol, le jumeau', 67, 'Juste après moi, on plonge d’une quarte.'],
    after: 'Cinq idées cueillies un peu partout dans la tour, et reconnues à l’oreille. Quelle écoute !',
    question: { ask: 'Touche un tableau pour l’écouter, puis touche son nom.', pairs: [['Un canon', canon], ['Un motif additif', CELL_ADD], ['Une cadence rompue', broken], ['Une marche', climb], ['Une mesure à cinq temps', FIVE]] },
  },
  {
    id: 'pont', name: 'Le pont des accords', color: '#e58a2f',
    story: 'Le pont s’est démonté ! Six accords, six planches.',
    hints: ['Écoute la basse, la note la plus grave. Elle descend trois fois d’une tierce.', 'Une tierce sous Do : La. Une tierce sous La : Fa.', 'À la fin, la dominante ramène à la maison.'],
    gift: ['Ré', 62, 'Avec Sol et Si, je forme l’accord de la dominante. Après moi, un grand saut : une sixte vers le haut !'],
    after: 'Do, La, Fa, Ré : trois tierces vers le bas. Puis Sol et Do : deux quartes vers le haut.',
    question: inOrder('La basse descend trois fois d’une tierce, puis monte deux fois d’une quarte. Remets les planches dans l’ordre.', ['Do, le départ', 'La mineur', 'Fa', 'Ré mineur', 'Sol 7', 'Do, l’arrivée'], '', { hear: BRIDGE }),
  },
  {
    id: 'machine', name: 'La machine à remonter le temps', color: '#b9803f',
    story: 'La machine a tout mélangé. Rends à chacun son siècle.',
    hints: ['Le plus vieux a quarante mille ans, le plus jeune est né dans les années 1960.', 'La chanson de Seikilos est gravée dans l’Antiquité ; la portée naît au Moyen Âge.', 'L’Orfeo date de 1607, les premiers pianos d’environ 1700, le phonographe de 1877.'],
    gift: ['Si', 71, 'Je suis la sensible : j’annonce la fin.'],
    after: 'Quarante mille ans de musique, dans le bon sens !',
    question: inOrder('Range du plus ancien au plus récent.', ['Les flûtes en os', 'L’épitaphe de Seikilos', 'La portée de Guido d’Arezzo', 'L’Orfeo de Monteverdi', 'Les premiers pianos', 'Le phonographe', 'In C de Terry Riley'], ''),
  },
  {
    id: 'miroir', name: 'Le double miroir', color: '#e0679a',
    story: 'Deux miroirs face à face. Le premier retourne les hauteurs, le second retourne le temps.',
    hints: ['Dans le premier miroir, monter d’un ton devient descendre d’un ton : Mi devient Do.', 'Le premier miroir, en entier : Ré, Do, Si, Sol, La, Ré.', 'Il ne reste qu’à le lire de droite à gauche.'],
    gift: ['Do aigu', 72, 'Je suis la maison, une octave plus haut. Après moi, tout s’allume.'],
    after: 'Et as-tu remarqué ? Aucune touche noire. Le Ré est au centre du dessin du clavier : autour de lui, les touches blanches se reflètent parfaitement !',
    question: { ask: 'Voici le motif : Ré, Mi, Fa, La, Sol, Ré. Retourne-le en miroir autour de Ré, puis joue ce miroir de la fin au début.', pads: [55, 57, 59, 60, 62, 64, 65, 67, 69], want: [62, 57, 55, 59, 60, 62], instrument: 'harpe', hear: song(0.4, [part('harpe', SECRET, 'le motif', 0.85)]) },
  },
];
export const RIDDLE_BY_ID = Object.fromEntries(RIDDLES.map((r) => [r.id, r]));

const FINAL = tune('C4 E4 G4 A4 G4 D4 B4 C5:3');
/** La dernière porte : les huit notes gagnées, à remettre dans l'ordre d'après ce qu'elles disent. */
export const DOOR = {
  id: 'porte', name: 'La dernière porte', color: '#d9a400',
  story: 'Chaque énigme t’a donné une note, et chaque note a parlé. Ensemble, elles forment une mélodie. Joue-la, et la porte s’ouvrira.',
  hints: ['Les trois premières notes forment l’accord de la maison.', 'La est entouré par les deux Sol. Après le deuxième, on plonge d’une quarte : Ré.', 'Sol, Ré, Si : c’est l’accord de la dominante. Et que veut la dominante ? Rentrer à la maison !'],
  after: 'Do Mi Sol La Sol Ré Si Do : la maison, le voyage, la tension, et la maison.',
  question: { ask: 'Joue les huit notes dans le bon ordre.', pads: [60, 62, 64, 65, 67, 69, 71, 72], want: FINAL.map((n) => n.midi), instrument: 'celesta' },
};
/** La mélodie de la porte, reprise par tout l'orchestre. */
export const FANFARE = song(0.34, [
  part('celesta', join(FINAL, tune('-:2'), shift(FINAL, 12)), 'ta mélodie', 0.75),
  part('trompette', late(FINAL, 12), 'la trompette', 0.45),
  harmony('C:4 G:3 C:5 C:4 G:3 C:3', { style: 'arpege', vel: 0.34 }),
  drum('pirateTambour', 'X-x-X-x-X-x-', 'la fête', { vel: 0.8, wait: 12 }),
]);
