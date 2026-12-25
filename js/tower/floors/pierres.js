// Quartier 2 — Les pierres : intervalles, accords, suites d'accords, modes.
import { FR_NAMES } from '../../music.js';
import { any, byHand, deg, demo, drum, harmony, inOrder, join, part, Q, shift, song, stretch, tune } from '../write.js';
import { barsFig, keysFig, stackFig } from '../figs.js';

const ALL = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72];
const COUNT = ['unisson', 'seconde', 'tierce', 'quarte', 'quinte', 'sixte', 'septième', 'octave'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** Deux notes l'une après l'autre, puis ensemble. */
const two = (a, b, name = 'les deux notes', instrument = 'piano') => song(0.55, [part(instrument, Object.assign([{ midi: a, at: 0, len: 1 }, { midi: b, at: 1, len: 1 }, { midi: a, at: 2, len: 2 }, { midi: b, at: 2, len: 2 }], { beats: 4 }), name, 0.65)], { flats: [1, 3].includes(b - a) });
const countInterval = () => {
  const from = any([0, 1, 2, 3, 4]);
  const size = any([1, 2, 3, 4, 5]);
  const good = `Une ${COUNT[size]}`;
  return Q(`De ${FR_NAMES[from]} à ${FR_NAMES[(from + size) % 7]}, en montant, c’est…`, good, [1, 2, 3, 4, 5, 6].filter((x) => x !== size).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => `Une ${COUNT[x]}`),
    `On compte les deux bouts : ${Array.from({ length: size + 1 }, (_, i) => FR_NAMES[(from + i) % 7]).join(', ')}. Cela fait ${size + 1} notes.`);
};
const smooth = () => {
  const calm = Math.random() < 0.5;
  const root = any([57, 60, 62]);
  const gap = calm ? any([7, 12, 4]) : any([1, 6, 11]);
  return Q('Écoute ces deux notes ensemble. Elles sont plutôt…', calm ? 'consonantes : elles se posent' : 'dissonantes : elles frottent', [calm ? 'dissonantes : elles frottent' : 'consonantes : elles se posent'],
    { 4: 'Une tierce majeure : douce et claire.', 7: 'Une quinte juste : solide comme un pont.', 12: 'Une octave : la même note, deux fois.', 1: 'Une seconde mineure : ça grince !', 6: 'Un triton : ça veut bouger.', 11: 'Une septième majeure : ça tire vers l’octave.' }[gap],
    { hear: two(root, root + gap) });
};

const intervalles = {
  id: 'intervalles', quarter: 'pierres', name: 'Les intervalles', room: 'L’escalier des distances', color: '#9b83ff',
  intro: 'Entre deux notes, il y a une distance. Moi, je la mesure en marches, avec mon petit mètre de bave.',
  savoirs: [
    {
      id: 'compter', title: 'Compter les deux bouts',
      text: ['Un *intervalle* est la distance entre deux notes. Pour trouver son nom, on compte toutes les notes, *les deux bouts compris*. De Do à Mi : Do, Ré, Mi. Trois notes : c’est une *tierce*.', 'Ensuite, les noms suivent les nombres : seconde (2), tierce (3), quarte (4), quinte (5), sixte (6), septième (7), octave (8). Deux fois la même note, c’est un unisson.'],
      fig: () => keysFig({ 60: '1', 62: '2', 64: '3' }),
      demos: [demo('Une seconde', two(60, 62)), demo('Une tierce', two(60, 64)), demo('Une quinte', two(60, 67)), demo('Une octave', two(60, 72))],
      toy: { type: 'pads', text: 'Pars de Do, et cherche la tierce, la quarte, la quinte et l’octave.', instrument: 'piano', midis: [60, 62, 64, 65, 67, 69, 71, 72] },
      more: 'Compter les deux bouts réserve une surprise : une tierce posée sur une tierce ne fait pas une sixte, mais une quinte (Do–Mi, puis Mi–Sol), car le Mi compte pour les deux. Quand les notes viennent l’une après l’autre, l’intervalle est mélodique ; quand elles sonnent ensemble, il est harmonique.',
      words: [['intervalle', 'la distance entre deux notes'], ['octave', 'l’intervalle de huit notes : on retrouve la même note, plus haut ou plus bas'], ['unisson', 'jouer ou chanter exactement la même note à plusieurs']],
      qs: [countInterval, countInterval, countInterval,
        Q('Une tierce posée sur une autre tierce, cela fait…', 'une quinte', ['une sixte', 'une septième'], 'Do–Mi, puis Mi–Sol : de Do à Sol, il y a cinq notes. Le Mi compte pour les deux.'),
        byHand('Joue une quinte en montant, à partir de Do.', [60, 62, 64, 65, 67, 69, 71, 72], [60, 67], 'Do, Ré, Mi, Fa, Sol : la cinquième note est Sol.')],
    },
    {
      id: 'qualite', title: 'Grande ou petite ? Majeur, mineur, juste',
      text: ['Do–Mi et Ré–Fa sont deux tierces. Pourtant, compte les demi-tons : quatre pour la première, trois pour la seconde ! La grande s’appelle tierce *majeure*, la petite tierce *mineure*.', 'Les secondes, les tierces, les sixtes et les septièmes existent ainsi en grand et en petit. L’unisson, la quarte, la quinte et l’octave sont dits *justes*.'],
      fig: () => barsFig([['2de mineure', 1], ['2de majeure', 2], ['3ce mineure', 3], ['3ce majeure', 4], ['quarte juste', 5], ['quinte juste', 7], ['octave', 12]], 'demi-tons'),
      demos: [demo('Tierce majeure', two(60, 64)), demo('Tierce mineure', two(60, 63)), demo('Seconde majeure', two(60, 62)), demo('Seconde mineure', two(60, 61))],
      more: 'On peut encore élargir ou rétrécir un intervalle : on dit alors augmenté ou diminué. La quarte augmentée (Fa–Si) et la quinte diminuée (Si–Fa) font toutes les deux six demi-tons : c’est le triton. « Majeur » vient d’un mot latin qui veut dire plus grand, « mineur » d’un mot qui veut dire plus petit.',
      words: [['majeur', 'pour un intervalle : le plus grand des deux'], ['mineur', 'pour un intervalle : le plus petit des deux'], ['juste', 'le nom des quartes, des quintes et des octaves ordinaires']],
      qs: [
        Q('Combien de demi-tons y a-t-il dans une tierce majeure ?', '4', ['2', '3', '5'], 'Do, Do♯, Ré, Ré♯, Mi : quatre petits pas.', { keep: true }),
        () => { const big = Math.random() < 0.5; const r = any([57, 60, 62, 65]); return Q('Cette tierce est…', big ? 'majeure' : 'mineure', [big ? 'mineure' : 'majeure'], big ? 'Quatre demi-tons : elle est claire et large.' : 'Trois demi-tons : elle est plus serrée, plus sombre.', { hear: two(r, r + (big ? 4 : 3)) }); },
        byHand('Joue une tierce mineure en montant, à partir du Do grave.', ALL, [60, 63], 'Trois demi-tons au-dessus de Do : Mi bémol.', { flats: true }),
        Q('Quel intervalle peut être « juste » ?', 'La quinte', ['La tierce', 'La sixte'], 'L’unisson, la quarte, la quinte et l’octave sont justes. Les autres sont majeurs ou mineurs.'),
        inOrder('Range ces intervalles, du plus petit au plus grand.', ['Seconde majeure', 'Tierce mineure', 'Tierce majeure', 'Quarte juste'], 'Deux, trois, quatre, puis cinq demi-tons.'),
      ],
    },
    {
      id: 'consonance', title: 'Les notes amies et les notes qui frottent',
      text: ['Certaines notes, jouées ensemble, semblent se fondre : c’est une *consonance*. D’autres frottent, comme deux chats dans le même panier : c’est une *dissonance*.', 'La dissonance n’est pas une erreur ! Elle crée de la *tension*, et la tension donne envie d’entendre la suite. Une musique sans aucune dissonance, c’est une histoire où il ne se passe rien.'],
      demos: [demo('Une octave et une quinte', join2(two(60, 72), two(60, 67))), demo('Une seconde mineure', two(64, 65)), demo('Le triton', two(65, 71)), demo('Le triton se repose', song(0.6, [part('piano', chordsOf([[65, 71], 2], [[64, 72], 3]), 'la tension, puis la détente', 0.65)]))],
      more: 'On raconte souvent qu’au Moyen Âge, l’Église avait interdit le triton, surnommé « le diable en musique ». C’est surtout une légende : les théoriciens conseillaient de l’éviter parce qu’il est difficile à chanter, et le surnom latin, diabolus in musica, n’apparaît que bien plus tard. Ce qui paraît dissonant change aussi avec les époques et les pays.',
      words: [['consonance', 'des notes qui se fondent bien ensemble'], ['dissonance', 'des notes qui frottent et créent de la tension'], ['triton', 'l’intervalle de trois tons, juste au milieu de l’octave']],
      qs: [smooth, smooth, smooth,
        Q('À quoi sert une dissonance ?', 'À créer une tension qui donne envie de la suite', ['À montrer que le musicien s’est trompé', 'À rendre la musique plus forte'], 'Tension, puis détente : c’est le moteur de beaucoup de musiques.'),
        Q('Combien de demi-tons y a-t-il dans un triton ?', '6', ['3', '5', '7'], 'Trois tons, donc six demi-tons : exactement la moitié de l’octave.', { keep: true })],
    },
    {
      id: 'renversement', title: 'Retourner un intervalle',
      text: ['Prends Do–Mi, une tierce. Fais sauter le Do par-dessus le Mi : tu obtiens Mi–Do, une *sixte*. Tu as *renversé* l’intervalle. Les deux morceaux forment ensemble une octave.', 'Deux astuces magiques : les deux nombres font toujours *neuf* (3 + 6, 4 + 5, 2 + 7). Et le grand devient petit : une tierce majeure se renverse en sixte mineure. Le juste reste juste.'],
      fig: () => barsFig([['tierce majeure', 4], ['sixte mineure', 8], ['octave', 12]], 'demi-tons'),
      demos: [demo('Tierce Do–Mi, puis sixte Mi–Do', join2(two(60, 64), two(64, 72))), demo('Quinte Do–Sol, puis quarte Sol–Do', join2(two(60, 67), two(67, 72)))],
      more: 'Pourquoi neuf et pas huit ? Parce que la note du milieu est comptée deux fois, une fois dans chaque intervalle. En demi-tons, pas de surprise : les deux intervalles font toujours douze. C’est très pratique pour trouver les grands intervalles : une septième mineure, c’est une seconde majeure retournée.',
      words: [['renversement', 'faire passer la note du bas au-dessus des autres']],
      qs: [
        Q('Une quinte renversée devient…', 'une quarte', ['une quinte', 'une sixte'], 'Cinq plus quatre font neuf.'),
        Q('Une seconde renversée devient…', 'une septième', ['une sixte', 'une tierce'], 'Deux plus sept font neuf.'),
        Q('Une tierce majeure renversée devient…', 'une sixte mineure', ['une sixte majeure', 'une quinte juste'], 'Trois plus six font neuf, et le majeur devient mineur.'),
        Q('Un intervalle et son renversement font ensemble…', 'une octave', ['une quinte', 'deux octaves'], 'En demi-tons, le total est toujours douze.'),
      ],
    },
  ],
  links: [['#/play/intervals', 'S’entraîner à reconnaître les intervalles'], ['#/adventure/bibliotheque', 'Aventure : La bibliothèque enchantée']],
  visit: { say: 'Un intervalle, c’est la distance entre deux notes. On compte les deux bouts.', ask: 'De Do à Sol, c’est quel intervalle ?', reply: 'Une quinte : Do, Ré, Mi, Fa, Sol, cela fait cinq !', hear: ['compter', 2] },
};

/** Des accords écrits note à note : chordsOf([[60, 64], 2], [[62], 1]). */
function chordsOf(...list) {
  let at = 0;
  const notes = [];
  for (const [midis, len] of list) { midis.forEach((midi) => notes.push({ midi, at, len })); at += len; }
  notes.beats = at;
  return notes;
}
/** Deux partitions d'une voix l'une après l'autre. */
function join2(a, b) { return song(a.pulse, [part(a.parts[0].instrument, join(a.parts[0].notes, b.parts[0].notes), a.parts[0].name, a.parts[0].vel)]); }

const TRIADS = [['majeur', [0, 4, 7], 'Une grande tierce en bas, une petite en haut : il est clair et stable.'], ['mineur', [0, 3, 7], 'Une petite tierce en bas, une grande en haut : il est plus sombre.'], ['diminué', [0, 3, 6], 'Deux petites tierces : il est tout serré, et il veut bouger.'], ['augmenté', [0, 4, 8], 'Deux grandes tierces : il flotte, sans savoir où se poser.']];
const triad = (root, semis, name = 'l’accord') => song(0.45, [part('piano', chordsOf(...semis.map((s) => [[root + s], 1]), [semis.map((s) => root + s), 3]), name, 0.6)], { flats: semis[1] === 3 });
const hearTriad = (some) => () => {
  const [name, semis, why] = any(TRIADS.slice(0, some));
  return Q('Écoute l’accord. Il est…', name, TRIADS.slice(0, some).map((t) => t[0]).filter((x) => x !== name), why, { hear: triad(any(semis[2] === 7 ? [57, 60, 62, 65] : [60, 62]), semis) });
};
const TUNE = tune('E4:2 G4 E4 | F4:2 A4 F4 | D4:2 G4 F4 | E4:4');
const TUNE_CHORDS = 'C F G C';
const STYLES = [['en accords plaqués', 'bloc', 'Toutes les notes tombent ensemble.'], ['en arpèges', 'arpege', 'Les notes de l’accord montent l’une après l’autre, comme sur une harpe.'], ['en basse d’Alberti', 'alberti', 'Grave, aigu, milieu, aigu : la main gauche tricote.']];
const accompanied = (style) => song(0.42, [part('violon', TUNE, 'la mélodie', 0.6), harmony(TUNE_CHORDS, { len: 4, style, vel: 0.36 })], { bar: 4 });

const accords = {
  id: 'accords', quarter: 'pierres', name: 'Les accords', room: 'La chambre des trois notes', color: '#34c995',
  intro: 'Une note toute seule, c’est joli. Trois notes empilées, c’est une maison ! Regarde comme elles tiennent bien.',
  savoirs: [
    {
      id: 'triade', title: 'Une note sur deux',
      text: ['Pour construire un *accord*, pose une note, saute la suivante, prends celle d’après, saute encore, et prends la dernière. Do, (Ré), *Mi*, (Fa), *Sol* : voilà l’accord de Do !', 'La note du bas s’appelle la *fondamentale* : elle donne son nom à l’accord. Celle du milieu est la *tierce*, celle du haut la *quinte*. Trois notes empilées de tierce en tierce font une *triade*.'],
      fig: () => stackFig([['accord de Do', ['Do', 'Mi', 'Sol'], ['tierce', 'tierce']], ['accord de Fa', ['Fa', 'La', 'Do'], ['tierce', 'tierce']], ['accord de Sol', ['Sol', 'Si', 'Ré'], ['tierce', 'tierce']]]),
      demos: [demo('Do, note à note puis ensemble', triad(60, [0, 4, 7])), demo('L’accord de Fa', triad(65, [0, 4, 7])), demo('L’accord de Sol', triad(67, [0, 4, 7]))],
      toy: { type: 'pads', text: 'Construis un accord : une note sur deux, à partir de n’importe où.', instrument: 'piano', midis: [60, 62, 64, 65, 67, 69, 71, 72, 74, 76] },
      more: 'Dans beaucoup de partitions de chansons, les accords sont écrits avec des lettres : C veut dire accord de Do majeur, Am accord de La mineur, G7 accord de Sol avec une septième. C’est de là que vient l’intérêt de connaître C, D, E, F, G, A, B !',
      words: [['accord', 'plusieurs notes, trois ou plus, jouées ensemble'], ['fondamentale', 'la note qui donne son nom à l’accord'], ['triade', 'un accord de trois notes, empilées de tierce en tierce']],
      qs: [
        byHand('Construis l’accord de Fa : une note sur deux.', [60, 62, 64, 65, 67, 69, 71, 72], [65, 69, 72], 'Fa, on saute Sol, La, on saute Si, Do.'),
        byHand('Construis l’accord de La.', [64, 65, 67, 69, 71, 72, 74, 76], [69, 72, 76], 'La, on saute Si, Do, on saute Ré, Mi.'),
        Q('Quelles notes forment l’accord de Sol ?', 'Sol, Si, Ré', ['Sol, La, Si', 'Sol, Do, Fa'], 'On prend une note sur deux à partir de Sol.'),
        Q('La note qui donne son nom à l’accord s’appelle…', 'la fondamentale', ['la quinte', 'la dominante'], 'Tout l’accord est construit au-dessus d’elle.'),
      ],
    },
    {
      id: 'couleurs', title: 'Quatre couleurs de triades',
      text: ['Avec des tierces grandes ou petites, on fabrique quatre triades. *Majeur* : grande, puis petite. *Mineur* : petite, puis grande. *Diminué* : deux petites. *Augmenté* : deux grandes.', 'Entre Do majeur et Do mineur, une seule note bouge, d’un seul demi-ton : Mi devient Mi bémol. Et pourtant, toute la lumière change !'],
      fig: () => stackFig([['majeur', ['Do', 'Mi', 'Sol'], ['4 demi-tons', '3 demi-tons']], ['mineur', ['Do', 'Mi♭', 'Sol'], ['3 demi-tons', '4 demi-tons']], ['diminué', ['Do', 'Mi♭', 'Sol♭'], ['3 demi-tons', '3 demi-tons']], ['augmenté', ['Do', 'Mi', 'Sol♯'], ['4 demi-tons', '4 demi-tons']]]),
      demos: TRIADS.map(([name, semis]) => demo(cap(name), { ...triad(60, semis), flats: name !== 'augmenté' })),
      more: 'On dit souvent que le majeur est joyeux et le mineur triste. C’est une habitude, plus qu’une règle : il existe des danses mineures très gaies et des chansons majeures à pleurer. L’accord diminué sert souvent de passage. L’accord augmenté partage l’octave en trois parts égales : l’oreille ne sait plus laquelle de ses notes est la fondamentale.',
      words: [['accord majeur', 'tierce majeure en bas, quinte juste : clair et stable'], ['accord mineur', 'tierce mineure en bas, quinte juste : plus sombre'], ['accord diminué', 'deux tierces mineures empilées : tendu, il veut bouger'], ['accord augmenté', 'deux tierces majeures empilées : flottant']],
      qs: [hearTriad(2), hearTriad(2), hearTriad(4),
        Q('Pour passer de Do majeur à Do mineur, on change…', 'la tierce : Mi devient Mi♭', ['la quinte : Sol devient Sol♭', 'la fondamentale : Do devient Do♯'], 'La tierce décide de la couleur de l’accord.'),
        byHand('Joue l’accord de Do mineur, note après note, du grave à l’aigu.', ALL, [60, 63, 67], 'Do, Mi bémol, Sol : petite tierce, puis grande tierce.', { flats: true })],
    },
    {
      id: 'renverses', title: 'Le même accord, la tête en bas',
      text: ['Do, Mi, Sol. Et si Mi passait en bas ? Mi, Sol, Do : ce sont les mêmes notes, donc le même accord. Il est seulement *renversé*. C’est son *premier renversement*. Avec Sol en bas, c’est le deuxième.', 'À quoi ça sert ? À voyager sans sauter ! Au lieu de bondir d’un accord à l’autre, les doigts glissent sur les notes les plus proches.'],
      fig: () => stackFig([['fondamental', ['Do', 'Mi', 'Sol'], ['tierce', 'tierce']], ['1er renversement', ['Mi', 'Sol', 'Do'], ['tierce', 'quarte']], ['2e renversement', ['Sol', 'Do', 'Mi'], ['quarte', 'tierce']]]),
      demos: [demo('Do et ses deux renversements', song(0.6, [part('piano', chordsOf([[60, 64, 67], 2], [[64, 67, 72], 2], [[67, 72, 76], 3]), 'l’accord de Do', 0.6)])), demo('Do, Fa, Sol, Do en sautant', song(0.55, [part('piano', chordsOf([[60, 64, 67], 2], [[65, 69, 72], 2], [[67, 71, 74], 2], [[60, 64, 67], 3]), 'de grands sauts', 0.6)])), demo('Les mêmes, en glissant', song(0.55, [part('piano', chordsOf([[60, 64, 67], 2], [[60, 65, 69], 2], [[59, 62, 67], 2], [[60, 64, 67], 3]), 'de petits pas', 0.6)]))],
      more: 'La note la plus grave s’appelle la basse. Dans l’état fondamental, la basse est la fondamentale ; dans un renversement, non. Le deuxième renversement sonne un peu en l’air : les compositeurs classiques l’aimaient juste avant la fin, pour faire attendre la conclusion. Dans les partitions de chansons, C/E veut dire : accord de Do, avec Mi à la basse.',
      words: [['basse', 'la note la plus grave d’un accord, ou l’instrument qui la joue'], ['état fondamental', 'quand la fondamentale est tout en bas']],
      qs: [
        Q('Mi, Sol, Do : quel est cet accord ?', 'Do, avec Mi à la basse', ['Mi, avec Do en haut', 'Sol, avec Mi à la basse'], 'Range-le une note sur deux : Do, Mi, Sol. C’est Do, renversé.'),
        Q('La, Do, Fa : quel est cet accord ?', 'Fa', ['La', 'Do'], 'Une note sur deux : Fa, La, Do. C’est l’accord de Fa, premier renversement.'),
        Q('Pourquoi renverser les accords ?', 'Pour passer de l’un à l’autre sans grands sauts', ['Pour changer un accord majeur en mineur', 'Pour que l’accord sonne beaucoup plus fort'], 'Les notes glissent vers leurs voisines : c’est plus doux et plus facile.'),
        () => { const jump = Math.random() < 0.5; const s = jump ? [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]] : [[60, 64, 67], [60, 65, 69], [59, 62, 67], [60, 64, 67]]; return Q('Comment les accords voyagent-ils ici ?', jump ? 'Par grands sauts' : 'Par petits pas', [jump ? 'Par petits pas' : 'Par grands sauts'], jump ? 'Tous les accords sont à l’état fondamental : la main doit bondir.' : 'Des renversements : la main reste presque sur place.', { hear: song(0.55, [part('piano', chordsOf(...s.map((x) => [x, 2])), 'les accords', 0.6)]) }); },
      ],
    },
    {
      id: 'septieme', title: 'Une note de plus : la septième',
      text: ['Ajoute encore une tierce sur la triade : tu obtiens un accord de *septième*, à quatre notes. Sol, Si, Ré… et Fa. Écoute-le : il ne veut pas rester là, il veut aller vers Do !', 'C’est la *septième de dominante*. Entre Si et Fa se cache un triton : Si pousse vers Do, Fa descend vers Mi. Et hop, à la maison.'],
      fig: () => stackFig([['Sol 7', ['Sol', 'Si', 'Ré', 'Fa'], ['tierce', 'tierce', 'tierce']], ['Do majeur 7', ['Do', 'Mi', 'Sol', 'Si'], ['tierce', 'tierce', 'tierce']]]),
      demos: [demo('Sol 7… puis Do', song(0.6, [part('piano', chordsOf([[59, 62, 65, 67], 3], [[60, 64, 67], 3]), 'la tension, puis le repos', 0.6), part('piano', tune('G2:3 C3:3'), 'la basse', 0.6)])), demo('Do majeur 7, rêveur', triad(60, [0, 4, 7, 11])), demo('La mineur 7, tout doux', triad(57, [0, 3, 7, 10]))],
      more: 'Dans le blues, les accords de septième ne cherchent plus à se résoudre : ils sont simplement la couleur du style. Le jazz continue d’empiler des tierces : neuvième, onzième, treizième. À la treizième, toutes les notes de la gamme sont dans l’accord !',
      words: [['septième de dominante', 'l’accord de quatre notes construit sur le cinquième degré : il tire vers la maison'], ['résolution', 'le moment où la tension se détend sur un accord stable']],
      qs: [
        Q('L’accord de Sol 7 donne envie d’entendre…', 'l’accord de Do', ['l’accord de Ré', 'le silence'], 'Si monte vers Do, Fa descend vers Mi : la tension se résout.', { hear: song(0.6, [part('piano', chordsOf([[59, 62, 65, 67], 4]), 'Sol 7', 0.6)]) }),
        Q('Combien de notes y a-t-il dans un accord de septième ?', '4', ['3', '5', '7'], 'Une triade, plus une tierce : quatre notes. La plus haute est à une septième de la fondamentale.', { keep: true }),
        byHand('Construis Sol 7 : quatre notes, une sur deux.', [67, 69, 71, 72, 74, 76, 77, 79], [67, 71, 74, 77], 'Sol, Si, Ré, Fa.'),
        Q('Quel intervalle tendu se cache dans Sol 7 ?', 'Le triton, entre Si et Fa', ['L’octave, entre Sol et Sol', 'La quarte juste, entre Ré et Sol'], 'Six demi-tons entre Si et Fa : c’est lui qui pousse l’accord en avant.'),
      ],
    },
    {
      id: 'accompagner', title: 'Mille façons d’accompagner',
      text: ['Un accord n’est pas obligé de tomber d’un bloc. On peut jouer ses notes l’une après l’autre : c’est un *arpège*, du mot italien « arpa », la harpe.', 'On peut aussi le tricoter : grave, aigu, milieu, aigu. C’est la *basse d’Alberti*, que Mozart aimait beaucoup. La mélodie et les accords ne changent pas, mais le tissu autour n’est plus le même.'],
      demos: STYLES.map(([name, style]) => demo(cap(name), accompanied(style))),
      more: 'Domenico Alberti était un chanteur et claveciniste vénitien du XVIIIe siècle. Il n’a sans doute pas inventé ce dessin, mais il l’a tellement utilisé qu’il lui a laissé son nom. Le premier prélude du Clavier bien tempéré de Bach est presque entièrement fait d’arpèges : pas de mélodie séparée, et pourtant il chante.',
      words: [['arpège', 'les notes d’un accord jouées l’une après l’autre'], ['basse d’Alberti', 'un accompagnement qui tricote l’accord : grave, aigu, milieu, aigu'], ['accompagnement', 'ce qui soutient la mélodie']],
      qs: [
        () => { const [name, style, why] = any(STYLES); return Q('Comment la mélodie est-elle accompagnée ?', name, STYLES.map((s) => s[0]).filter((x) => x !== name), why, { hear: accompanied(style) }); },
        Q('Le mot « arpège » vient du nom d’un instrument. Lequel ?', 'La harpe', ['L’orgue', 'La trompette'], '« Arpa », en italien. Les doigts égrènent les cordes l’une après l’autre.'),
        Q('Quand on arpège un accord, les notes…', 'viennent l’une après l’autre', ['tombent toutes ensemble', 'changent de nom'], 'C’est toujours le même accord, mais déroulé dans le temps.'),
      ],
    },
  ],
  links: [['#/play/chords', 'S’entraîner à reconnaître les accords'], ['#/adventure/squelettes', 'Aventure : majeur et mineur au bal des squelettes'], ['#/piece/bach-prelude-c', 'Écouter le prélude en Do de Bach, tout en arpèges']],
  visit: { say: 'Pour faire un accord, je prends une note sur deux. Do, Mi, Sol !', ask: 'Écoutez : celui-ci est majeur ou mineur ?', reply: 'Mineur : sa tierce est plus petite, il est plus sombre.', hear: ['couleurs', 1] },
};

const CADENCES = [
  ['La cadence parfaite', 'C F G C', 'Sol, puis Do : la phrase est finie. C’est un point.', tune('E4:2 G4:2 | A4:2 F4:2 | D4:2 B3:2 | C4:4')],
  ['La demi-cadence', 'C F C G', 'La phrase s’arrête sur Sol : on attend la suite, comme après une virgule.', tune('E4:2 G4:2 | A4:2 F4:2 | E4:2 C4:2 | D4:4')],
  ['La cadence plagale', 'C G F C', 'Fa, puis Do : une fin toute douce, comme un « amen ».', tune('E4:2 G4:2 | D4:2 G4:2 | F4:2 A4:2 | G4:4')],
  ['La cadence rompue', 'C F G Am', 'On attendait Do, et c’est La mineur qui arrive : surprise !', tune('E4:2 G4:2 | A4:2 F4:2 | D4:2 B3:2 | C4:4')],
];
const cadence = ([, chords, , melody]) => song(0.4, [part('violon', melody, 'la mélodie', 0.55), harmony(chords, { len: 4, vel: 0.42 })], { bar: 4 });
const POP = song(0.36, [part('piano', tune('G4 E4 D4 E4 | D4 B3 D4:2 | E4 C4 B3 C4 | A3 C4 F4:2 | G4 E4 D4 E4 | D4 B3 D4:2 | E4 C4 B3 C4 | C4:4'), 'la mélodie', 0.68), harmony('C G Am F C G Am F', { style: 'temps', vel: 0.28, center: 58 }), drum('tambour', 'X-x-', 'la batterie', { times: 8, vel: 0.4 })], { bar: 4 });
const CANON = song(0.42, [part('violon', tune('F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 | D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A4 G4 B4 A4 G4 | F#4:4'), 'la mélodie', 0.5), harmony('D A Bm F#m G D G A D A Bm F#m G D G A D:4', { len: 2, vel: 0.32, center: 60 })], { bar: 4 });
const BLUES = song(0.3, [part('sifflet', stretch(Object.assign(join(...['8:2 7 6 | 5:2 - -', '1 3 5 6 | 5 3 1:2'].map((x) => deg('blues', 60, x.replace(/\|/g, ' '))), ...['8:2 7 6 | 5:2 - -', '1 3 5 6 | 5 3 1:2'].map((x) => deg('blues', 60, x.replace(/\|/g, ' '))), ...['8:2 9 8 | 7:2 5:2', '6 5 3 2 | 1:4'].map((x) => deg('blues', 60, x.replace(/\|/g, ' '))))), 1), 'la mélodie', 0.5), harmony('C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 C7', { style: 'temps', vel: 0.3, center: 58, low: 'contrebasse' }), drum('tambour', 'XxXx', 'la batterie', { times: 12, vel: 0.35 })], { bar: 4, flats: true });

const suites = {
  id: 'suites', quarter: 'pierres', name: 'Les suites d’accords', room: 'La galerie des quatre accords', color: '#e58a2f',
  intro: 'Un accord, c’est une image. Plusieurs accords à la suite, c’est un film ! Dans cette galerie, on part de la maison et on y revient.',
  savoirs: [
    {
      id: 'degres', title: 'La maison, le voyage, la tension',
      text: ['Sur chaque note de la gamme, on peut construire un accord. On les numérote en chiffres romains : I, II, III, IV, V, VI, VII. Ce sont les *degrés*.', 'Trois sont les chefs. Le I, la *tonique*, c’est la maison : on s’y repose. Le IV, la *sous-dominante*, c’est le voyage. Le V, la *dominante*, c’est la tension : il veut rentrer. Avec ces trois-là, on accompagne déjà des centaines de chansons.'],
      demos: [demo('Maison, voyage, tension, maison', song(0.45, [harmony('C F G C', { len: 4, vel: 0.5 })], { bar: 4 })), demo('La même histoire, en Ré', song(0.45, [harmony('D G A D', { len: 4, vel: 0.5 })], { bar: 4 }))],
      toy: { type: 'accords', text: 'Compose ta suite, puis écoute-la. Essaie de finir sur le I… ou pas !' },
      more: 'Les numéros sont plus pratiques que les noms : I–IV–V–I raconte la même histoire dans toutes les tonalités. On écrit souvent les accords mineurs en petites lettres : dans une gamme majeure, le I, le IV et le V sont majeurs ; ii, iii et vi sont mineurs ; le vii° est diminué.',
      words: [['degré', 'la place d’une note ou d’un accord dans la gamme, de I à VII'], ['tonique', 'le premier degré : la maison'], ['dominante', 'le cinquième degré : la tension qui veut rentrer'], ['sous-dominante', 'le quatrième degré : le voyage']],
      qs: [
        Q('Quel degré est la maison ?', 'Le I, la tonique', ['Le IV, la sous-dominante', 'Le V, la dominante'], 'C’est là qu’on se repose. Presque tous les morceaux finissent sur le I.'),
        Q('En Do majeur, quel est l’accord du V ?', 'Sol', ['Fa', 'La mineur'], 'Do, Ré, Mi, Fa, Sol : la cinquième note.'),
        Q('En Sol majeur, quel est l’accord du IV ?', 'Do', ['Ré', 'Fa'], 'Sol, La, Si, Do : la quatrième note.'),
        inOrder('Range l’histoire dans l’ordre le plus courant : on part, on voyage, ça se tend, on rentre.', ['Do (I), le départ', 'Fa (IV)', 'Sol (V)', 'Do (I), le retour'], 'Maison, voyage, tension, maison : I–IV–V–I.'),
      ],
    },
    {
      id: 'cadences', title: 'La ponctuation de la musique',
      text: ['Quand on écrit, on ponctue : un point, une virgule, un point d’exclamation. En musique aussi : ce sont les *cadences*, les deux derniers accords d’une phrase.', 'V–I, c’est la *cadence parfaite* : le point. Finir sur V, c’est la *demi-cadence* : la virgule. IV–I, la *plagale*, dit « amen » tout doucement. Et V–vi, la *cadence rompue*, fait croire qu’on rentre… et tourne au dernier moment.'],
      demos: CADENCES.map((c) => demo(c[0], cadence(c))),
      more: 'Le mot « cadence » vient de l’italien cadenza, de la famille de « tomber » : la phrase retombe à la fin. Dans un concerto, une cadence est autre chose : c’est le moment où l’orchestre se tait et où le soliste brille tout seul. La cadence rompue est très utile pour allonger une fin : l’auditeur croit que c’est fini, et l’histoire repart.',
      words: [['cadence', 'les accords qui terminent une phrase, comme une ponctuation'], ['cadence rompue', 'V suivi d’un autre accord que I : une fausse fin']],
      qs: [
        ...[0, 1].map(() => () => { const c = any(CADENCES); return Q('Comment finit cette phrase ?', c[0], CADENCES.map((x) => x[0]).filter((x) => x !== c[0]), c[2], { hear: cadence(c) }); }),
        Q('Quelle cadence ressemble à un point à la fin d’une phrase ?', 'La cadence parfaite, V–I', ['La demi-cadence, qui finit sur V', 'La cadence rompue, V–vi'], 'La tension du V se résout sur le I : on est rentré.'),
        Q('La cadence rompue est une surprise parce que…', 'on attendait la maison, et un autre accord arrive', ['la musique s’arrête d’un coup, au milieu d’une note', 'le rythme change, et tout le monde accélère'], 'Après le V, l’oreille attend le I. Elle reçoit souvent le vi.'),
      ],
    },
    {
      id: 'quatre', title: 'Quatre accords pour mille chansons',
      text: ['Do, Sol, La mineur, Fa. En chiffres : *I–V–vi–IV*. Cette suite tourne en boucle dans une quantité incroyable de chansons d’aujourd’hui. Change la mélodie, le rythme, les paroles, et c’est une autre chanson !', 'L’idée est ancienne. Vers la fin du XVIIe siècle, *Pachelbel* a écrit un canon sur huit accords qui se répètent du début à la fin, vingt-huit fois de suite.'],
      fig: () => stackFig([['Do · I', ['Do', 'Mi', 'Sol'], []], ['Sol · V', ['Sol', 'Si', 'Ré'], []], ['La mineur · vi', ['La', 'Do', 'Mi'], []], ['Fa · IV', ['Fa', 'La', 'Do'], []]]),
      demos: [demo('Une chanson sur I–V–vi–IV', POP), demo('La suite du Canon de Pachelbel', CANON)],
      more: 'Pourquoi cette suite marche-t-elle si bien en boucle ? Le IV final ne se repose pas : il donne envie de repartir vers le I. Une suite d’accords toute seule n’appartient à personne ; c’est la mélodie, les paroles et l’arrangement qui font une œuvre. La même suite commencée par le vi (vi–IV–I–V) paraît plus sombre.',
      words: [['grille', 'la suite d’accords d’une chanson, écrite mesure par mesure'], ['basse obstinée', 'une ligne de basse répétée du début à la fin, pendant que tout change au-dessus']],
      qs: [
        Q('En Do majeur, I–V–vi–IV donne…', 'Do, Sol, La mineur, Fa', ['Do, Fa, Sol, Do', 'Do, Ré mineur, Mi mineur, Fa'], 'Premier, cinquième, sixième, quatrième degrés.'),
        inOrder('Remets la suite I–V–vi–IV dans l’ordre.', ['Do', 'Sol', 'La mineur', 'Fa'], 'I, V, vi, IV : et on recommence !'),
        Q('Dans le Canon de Pachelbel, qu’est-ce qui ne change jamais ?', 'La basse, toujours les mêmes huit notes', ['La mélodie du violon', 'Le nombre de musiciens qui jouent'], 'Les violons inventent sans cesse, au-dessus d’une basse obstinée.'),
        Q('Combien d’accords différents entends-tu tourner dans cette chanson ?', '4', ['1', '2', '8'], 'Do, Sol, La mineur, Fa, puis on recommence.', { hear: POP, keep: true }),
      ],
    },
    {
      id: 'blues', title: 'Le blues : douze mesures, trois accords',
      text: ['Le *blues* est né dans le Sud des États-Unis, chez les Afro-Américains, à la fin du XIXe siècle. Sa grille la plus connue a *douze mesures* et seulement trois accords : I, IV et V.', 'Quatre mesures de maison, deux de voyage, deux de maison, puis tension, voyage, maison. Par-dessus, une phrase, la même phrase, et une réponse. Tu peux inventer pendant des heures !'],
      fig: () => `<div class="grille">${['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'I'].map((d) => `<span class="d${d}">${d}</span>`).join('')}</div>`,
      demos: [demo('Une grille de blues', BLUES)],
      toy: { type: 'pads', text: 'La gamme de blues. Lance la grille au-dessus, et improvise : toutes ces notes marchent !', instrument: 'piano', midis: [60, 63, 65, 66, 67, 70, 72], flats: true },
      more: 'La note bleue (blue note) est une note un peu plus basse que prévu, qu’on fait glisser avec la voix ou la guitare. Le blues parle souvent de la vie dure, mais il sert à la traverser, pas à s’y noyer. Le jazz, le rock et la soul sont ses enfants.',
      words: [['blues', 'une musique née chez les Afro-Américains du Sud des États-Unis ; sa grille la plus connue a douze mesures'], ['improviser', 'inventer la musique en la jouant'], ['blue note', 'une note un peu abaissée, qui donne sa couleur au blues']],
      qs: [
        Q('Combien de mesures a la grille de blues la plus connue ?', '12', ['8', '10', '16'], 'Trois lignes de quatre mesures.', { keep: true }),
        Q('Quels accords suffisent pour jouer un blues ?', 'I, IV et V', ['ii, iii et vi', 'Les sept accords de la gamme'], 'La maison, le voyage et la tension.'),
        Q('« Improviser », c’est…', 'inventer la musique en la jouant', ['jouer très vite', 'lire une partition pour la première fois'], 'Dans le blues et le jazz, chaque musicien invente au-dessus de la grille.'),
        inOrder('Range les étapes de la grille de blues.', ['Quatre mesures de I', 'Deux mesures de IV', 'Deux mesures de I', 'V, IV, puis I'], 'Maison, voyage, maison, puis la grande descente vers la maison.'),
      ],
    },
    {
      id: 'moduler', title: 'Déménager : la modulation',
      text: ['Un morceau n’est pas obligé de garder la même maison du début à la fin. S’il change de *tonalité* en route, on dit qu’il *module*. Souvent, tout monte d’un cran au dernier refrain : quelle énergie !', 'Certaines tonalités sont voisines : elles ont presque toutes leurs notes en commun. De Do, on va facilement à Sol (un seul dièse de plus) ou à Fa (un seul bémol). Le *cycle des quintes* range toutes les tonalités en cercle, chacune à côté de ses voisines.'],
      demos: [demo('Le refrain monte d’un ton', song(0.34, [part('trompette', join(tune('E4 G4 C5:2 | B4 A4 G4:2 | A4 F4 D4 G4 | E4:4'), shift(tune('E4 G4 C5:2 | B4 A4 G4:2 | A4 F4 D4 G4 | E4:4'), 2)), 'la mélodie', 0.5), harmony('C G F:2 G:2 C D A G:2 A:2 D', { style: 'temps', vel: 0.32 })], { bar: 4 })), demo('De Do à Sol, en passant par Ré 7', song(0.42, [harmony('C F C Am D7 G', { len: 3, vel: 0.48 })], { bar: 3 }))],
      toy: { type: 'roue', text: 'Chaque pas vers la droite monte d’une quinte et ajoute un dièse. Vers la gauche, un bémol.' },
      more: 'Pour savoir combien de dièses ou de bémols il faut, compte les pas depuis Do. En face de Do, tout en bas du cercle, Fa♯ et Sol♭ se rejoignent : six dièses ou six bémols, pour les mêmes touches. Chaque tonalité majeure a aussi une cousine mineure qui utilise les mêmes notes : pour Do majeur, c’est La mineur.',
      words: [['tonalité', 'la maison d’un morceau : sa note de repos et sa gamme'], ['moduler', 'changer de tonalité au cours du morceau'], ['cycle des quintes', 'les douze tonalités rangées en cercle, de quinte en quinte']],
      qs: [
        Q('Quelles sont les deux voisines de Do majeur, sur le cycle des quintes ?', 'Sol et Fa', ['Ré et Si', 'Mi et La'], 'Une quinte au-dessus : Sol. Une quinte au-dessous : Fa.'),
        Q('« Moduler », c’est…', 'changer de tonalité en cours de route', ['jouer de plus en plus doucement', 'répéter le refrain une fois de plus'], 'La musique déménage dans une autre maison.'),
        Q('Quelle gamme mineure utilise les mêmes notes que Do majeur ?', 'La mineur', ['Do mineur', 'Sol mineur'], 'On les appelle des gammes relatives : mêmes notes, autre maison.'),
        Q('Que se passe-t-il au milieu de cet extrait ?', 'Toute la chanson monte d’un ton', ['La chanson ralentit', 'Un tambour arrive'], 'La même mélodie, dans une nouvelle maison, deux demi-tons plus haut.', { hear: song(0.3, [part('piano', join(tune('G4 E4 C4 E4 | G4:2 A4 G4 | F4 D4 G4 B3 | C4:4'), shift(tune('G4 E4 C4 E4 | G4:2 A4 G4 | F4 D4 G4 B3 | C4:4'), 2)), 'la mélodie', 0.65), harmony('C C G C D D A D', { vel: 0.32 })], { bar: 4 }) }),
      ],
    },
  ],
  links: [['#/adventure/amerique', 'Aventure : L’Amérique et ses gammes'], ['#/adventure/pirates', 'Aventure : couplet, refrain et transposition chez les pirates'], ['#/piece/beethoven-ode-joie', 'Écouter l’Ode à la joie']],
  visit: { say: 'Un morceau part de la maison, voyage, se tend, et rentre. Écoutez bien les accords.', ask: 'Cette phrase, elle est finie ou pas ?', reply: 'Non ! Elle s’arrête sur la dominante, comme une virgule.', hear: ['cadences', 1] },
};

const HOUSE = tune('E4 G4 A4 B4 | A4 G4 E4 D4 | E4 F4 G4 E4 | D4 E4 D4:2 | E4 G4 A4 G4 | A4:4');
const house = (low, name) => song(0.36, [part('flute', shift(HOUSE, 12), 'toujours la même mélodie', 0.65)], { drone: [{ midis: [low, low + 12], vel: 0.6, name }], bar: 4 });
const MODE_TEXT = '1:2 2 3 4:2 5:2 | 7 6 5 4 3 2 1:3';
const inMode = (id, tonic = 62) => song(0.3, [part('harpe', deg(id, tonic, MODE_TEXT), 'la mélodie', 0.8)], { drone: [{ midis: [tonic - 24, tonic - 12], vel: 0.55 }], flats: ['mineur', 'phrygien', 'locrien'].includes(id) });
const WORLD = [
  ['Pentatonique majeure', song(0.3, [part('guzheng', deg('penta', 62, '1 2 3 5 | 6:2 5 3 | 2 3 5 3 | 2 1 1:2'), 'cinq notes', 0.8)], { drone: [{ midis: [38, 50], vel: 0.4 }] })],
  ['Pentatonique mineure', song(0.3, [part('sentierVoix', deg('pentaMineur', 57, '6:2 5 4 | 5 4 3:2 | 4 3 2 3 | 1:4'), 'cinq notes, plus sombres', 0.8)], { drone: [{ midis: [45], vel: 0.4 }] })],
  ['Double harmonique', song(0.3, [part('roseau', deg('orient', 60, '1:2 2 3 | 4 5 6 7 | 8:2 7 6 | 5 4 3 2 | 1:4'), 'deux très grandes marches, entourées de petites', 0.8)], { drone: [{ midis: [36, 48], vel: 0.5 }], flats: true })],
  ['Gamme par tons', song(0.3, [part('celesta', deg('tons', 60, '1 2 3 4 | 5 6 7:2 | 6 4 5 3 | 2 4 3:2'), 'rien que des tons', 0.8)])],
];
const DORIAN = song(0.32, [part('trompette', deg('dorien', 62, '- 5 7 8 | 9:3 8 | 7 5 6:2 | 5:4 | - 4 5 7 | 6 5 4 3 | 2 3 1:2 | 1:4'), 'l’improvisation', 0.5), harmony('Dm7 Dm7 Dm7 Dm7 Dm7 Dm7 Dm7 Dm7', { vel: 0.26, low: 'contrebasse' }), drum('charleston', 'X-xx', 'la cymbale', { times: 8, vel: 0.35 })], { bar: 4 });
const TONAL = song(0.4, [part('piano', tune('E4 G4 F4 A4 | G4 B4 C5:2 | A4 F4 D4 B3 | C4:4'), 'la mélodie', 0.65), harmony('C:2 F:2 G:2 C:2 F:2 G7:2 C:4', { vel: 0.4 })], { bar: 4 });
const MODAL = song(0.4, [part('bansuri', deg('dorien', 62, '1:3 2 | 3 5 4:2 | 5 7 6 5 | 4 3 2 3 | 1:4'), 'la mélodie', 0.7)], { drone: [{ midis: [38, 45, 50], vel: 0.55 }], bar: 4 });

const modes = {
  id: 'modes', quarter: 'pierres', name: 'La musique modale', room: 'La salle des sept lampes', color: '#c65fa0',
  intro: 'Sept lampes, sept lumières. Les notes sont les mêmes… mais la pièce change de couleur ! Allume-les une par une.',
  savoirs: [
    {
      id: 'maison', title: 'Mêmes notes, autre maison',
      text: ['Prends les touches blanches du piano. Si la musique se repose sur Do, tu entends Do majeur. Mais si elle se repose sur Ré, avec *les mêmes touches*, tout change de couleur !', 'Un *mode*, c’est cela : une gamme, plus une note qui sert de maison. Ce n’est pas la liste des notes qui compte, c’est la distance entre chaque note et la maison.'],
      demos: [demo('La mélodie, posée sur Do', house(36, 'la maison : Do')), demo('La même, posée sur Ré', house(38, 'la maison : Ré')), demo('La même, posée sur La', house(33, 'la maison : La'))],
      toy: { type: 'pads', text: 'Allume le bourdon de Ré, et promène-toi sur les touches blanches. Reviens souvent à Ré : c’est la maison.', instrument: 'harpe', midis: [62, 64, 65, 67, 69, 71, 72, 74], drone: [38, 50] },
      more: 'Quand on passe de Do majeur à Ré dorien, aucune note ne change. Ce qui change, c’est le rôle de chacune : le Fa était la quarte de Do, il devient la tierce mineure de Ré. Pour installer une maison, les musiciens la tiennent en bourdon, la répètent, ou finissent leurs phrases dessus.',
      words: [['mode', 'une gamme et la note qui lui sert de maison'], ['finale', 'dans la musique modale, la note sur laquelle la mélodie se repose']],
      qs: [
        Q('Pourquoi la même mélodie change-t-elle de couleur ?', 'Parce que la maison, en dessous, a changé', ['Parce qu’elle est jouée plus vite', 'Parce que ses notes ont changé'], 'Les notes sont les mêmes, mais on les entend par rapport à une autre note de repos.'),
        Q('Un mode, c’est…', 'une gamme et sa note de repos', ['une façon de s’habiller', 'un morceau sans mélodie'], 'Les mêmes notes, avec une autre maison, donnent un autre mode.'),
        Q('Avec les touches blanches et Ré comme maison, on joue en…', 'Ré dorien', ['Ré majeur', 'Do mineur'], 'Ré majeur demanderait un Fa♯ et un Do♯.'),
      ],
    },
    {
      id: 'sept', title: 'Les sept lampes',
      text: ['Avec les sept touches blanches, on a sept maisons possibles, donc sept modes : *ionien* (Do), *dorien* (Ré), *phrygien* (Mi), *lydien* (Fa), *mixolydien* (Sol), *éolien* (La) et *locrien* (Si).', 'On peut les ranger du plus clair au plus sombre. Tout en haut, le lydien brille. Ensuite, à chaque étape, une note descend d’un demi-ton, et la lumière baisse un peu.'],
      toy: { type: 'modes', text: 'La même phrase, toujours à partir de Ré. Descends les lampes une à une, et écoute quelle note change.' },
      demos: [demo('Lydien, le plus clair', inMode('lydien')), demo('Dorien, au milieu', inMode('dorien')), demo('Phrygien, bien sombre', inMode('phrygien'))],
      more: 'L’ordre de la lumière : lydien, ionien, mixolydien, dorien, éolien, phrygien, locrien. L’ionien n’est autre que le majeur, et l’éolien le mineur naturel. Chaque mode a sa note de caractère : la quarte haute du lydien, la septième basse du mixolydien, la sixte haute du dorien, la seconde basse du phrygien. Le locrien n’a pas de quinte juste au-dessus de sa maison : il a du mal à s’y reposer.',
      words: [['dorien', 'le mode de Ré : mineur, avec une sixte claire'], ['phrygien', 'le mode de Mi : mineur, avec une seconde toute serrée'], ['lydien', 'le mode de Fa : majeur, avec une quarte haute et brillante'], ['mixolydien', 'le mode de Sol : majeur, avec une septième basse']],
      qs: [
        Q('Quel mode est le plus lumineux ?', 'Le lydien', ['Le dorien', 'Le phrygien'], 'Sa quarte est haussée : c’est la lampe tout en haut.'),
        Q('Quel autre nom porte le mode ionien ?', 'La gamme majeure', ['La gamme mineure', 'La gamme de blues'], 'Les touches blanches, avec Do comme maison.'),
        () => { const [good, other, id, why] = any([['plutôt clair', 'plutôt sombre', 'lydien', 'C’est le lydien, la lampe la plus claire.'], ['plutôt sombre', 'plutôt clair', 'phrygien', 'C’est le phrygien, avec sa seconde toute serrée.']]); return Q('Ce mode est…', good, [other], why, { hear: inMode(id) }); },
        inOrder('Range ces modes, du plus clair au plus sombre.', ['Lydien', 'Ionien (majeur)', 'Dorien', 'Phrygien'], 'À chaque étape, des notes descendent d’un demi-ton.'),
      ],
    },
    {
      id: 'tonal', title: 'Une route ou un paysage ?',
      text: ['La musique *tonale*, celle de Mozart ou des chansons à quatre accords, est comme une route : tension, détente, tension, détente. Les accords te tirent en avant, jusqu’à la maison.', 'La musique *modale* est comme un paysage. Il y a peu de changements d’accords, parfois aucun. On ne se demande pas où l’on va : on regarde la lumière. Le voyage est dans la mélodie.'],
      demos: [demo('Une route : tonale', TONAL), demo('Un paysage : modale', MODAL)],
      more: 'L’outil de la musique tonale est la sensible : la note juste sous la maison, qui brûle d’envie d’y monter (Si vers Do). Beaucoup de modes n’en ont pas : leur septième note est un ton entier sous la maison, et elle tire beaucoup moins. En Europe, la musique est surtout tonale du XVIIe au XIXe siècle. Avant, et dans une grande partie du monde encore aujourd’hui, elle est modale.',
      words: [['musique tonale', 'une musique où les accords se tendent et se détendent autour d’une tonique'], ['musique modale', 'une musique qui explore la couleur d’un mode, avec peu ou pas de changements d’accords'], ['sensible', 'la note un demi-ton sous la tonique, qui tire vers elle']],
      qs: [
        Q('Route ou paysage ?', 'Un paysage : un bourdon, et la mélodie se promène', ['Une route : les accords changent et tirent vers la fin'], 'Aucun changement d’accord : la musique est modale.', { hear: MODAL }),
        Q('Route ou paysage ?', 'Une route : les accords changent et tirent vers la fin', ['Un paysage : un bourdon, et la mélodie se promène'], 'Do, Fa, Sol, Do : la musique est tonale.', { hear: TONAL }),
        Q('En Do majeur, quelle note est la sensible, celle qui veut monter vers la maison ?', 'Si', ['Sol', 'Ré'], 'Un demi-ton seulement la sépare de Do.'),
        Q('Dans la musique modale, les accords…', 'changent peu, ou pas du tout', ['changent à chaque temps', 'sont toujours majeurs'], 'C’est la couleur du mode qui compte, pas la course des accords.'),
      ],
    },
    {
      id: 'monde', title: 'Des gammes du monde entier',
      text: ['Toutes les gammes n’ont pas sept notes. La *pentatonique* n’en a que cinq, sans aucun demi-ton : rien ne frotte. On la trouve en Chine, en Écosse, en Afrique de l’Ouest, chez les peuples d’Amérique, dans le blues… Presque partout !', 'D’autres gammes ont de très grandes marches à côté de toutes petites. Et la *gamme par tons* n’a que des marches égales : l’oreille ne trouve plus la maison. On flotte.'],
      demos: WORLD.map(([name, score]) => demo(name, score)),
      toy: { type: 'pads', text: 'Sur les cinq notes de la pentatonique, tu ne peux pas te tromper : tout va ensemble.', instrument: 'koto', midis: [62, 64, 66, 69, 71, 74, 76, 78], drone: [38, 45] },
      more: 'En Inde, un raga est bien plus qu’une gamme : il a ses phrases, ses ornements, et souvent son heure de la journée. Dans les musiques arabes et turques, certains modes, les maqams, utilisent des notes qui tombent entre les touches du piano. Les douze notes du piano ne sont qu’une façon parmi d’autres de découper l’octave.',
      words: [['pentatonique', 'une gamme de cinq notes ; la plus connue n’a pas de demi-ton'], ['raga', 'en Inde, un mode avec ses phrases, ses ornements et son humeur'], ['maqam', 'un mode des musiques arabes et turques, parfois avec des notes entre les touches du piano']],
      qs: [
        Q('Combien de notes a une gamme pentatonique ?', '5', ['4', '6', '7'], '« Penta » veut dire cinq en grec, comme dans pentagone.', { keep: true }),
        Q('Pourquoi est-il si facile d’improviser sur la gamme pentatonique ?', 'Elle n’a aucun demi-ton : ses notes frottent très peu', ['Elle n’a que deux notes : impossible de se tromper', 'Elle se joue toujours lentement : on a le temps'], 'Même jouées toutes ensemble, ses cinq notes restent douces.'),
        () => { const [name, score] = any(WORLD.slice(0, 4)); return Q('Quelle gamme entends-tu ?', name, WORLD.map((w) => w[0]).filter((x) => x !== name), { 'Pentatonique majeure': 'Cinq notes claires, sans frottement.', 'Pentatonique mineure': 'Cinq notes aussi, mais plus sombres.', 'Double harmonique': 'Deux très grandes marches, entourées de toutes petites.', 'Gamme par tons': 'Toutes les marches sont égales : on flotte.' }[name], { hear: score }); },
        Q('En Inde, un raga, c’est…', 'un mode avec ses phrases, ses ornements et son humeur', ['un petit tambour que l’on accorde avec un marteau', 'une danse à trois temps, pour les jours de fête'], 'Deux ragas peuvent avoir les mêmes notes, et pourtant être bien différents.'),
      ],
    },
    {
      id: 'histoire', title: 'Des monastères au jazz',
      text: ['Au Moyen Âge, le *chant grégorien* des monastères était modal : une seule mélodie, sans accords, avec son propre mode. Les chansons des villages l’étaient souvent aussi.', 'Puis les accords ont pris le pouvoir pendant trois siècles. Mais les modes n’ont jamais disparu. Claude *Debussy* leur a rouvert la porte vers 1900, et en 1959, le trompettiste *Miles Davis* a enregistré Kind of Blue : des accords qui ne changent presque plus, et toute la place pour rêver.'],
      demos: [demo('À la façon d’un chant de monastère', song(0.42, [part('sentierChoeur', deg('dorien', 50, '1 2 3 2 | 4 5 4:2 | 5 7 5 4 | 3 4 2:2 | 1 3 2 0 | 1:4'), 'une seule mélodie', 0.75)])), demo('À la façon du jazz modal', DORIAN)],
      more: 'Le chant grégorien se range en huit modes. Les noms grecs, dorien, phrygien, lydien, ont été repris au Moyen Âge à la théorie de la Grèce antique… mais en les mélangeant : le dorien des Grecs n’est pas le nôtre. So What, le premier morceau de Kind of Blue, n’utilise que deux modes : Ré dorien, et le même un demi-ton plus haut.',
      words: [['chant grégorien', 'le chant en latin des monastères du Moyen Âge : une seule mélodie, sans accords'], ['jazz modal', 'un jazz qui improvise longtemps sur un même mode']],
      qs: [
        Q('Le chant grégorien, c’est…', 'une seule mélodie, sans accords', ['une grande suite d’accords', 'un duel de tambours'], 'Tout le monde chante la même ligne, et la couleur vient du mode.'),
        Q('Qui a enregistré Kind of Blue, un disque de jazz modal ?', 'Miles Davis', ['Claude Debussy', 'Johann Pachelbel'], 'C’était en 1959.'),
        inOrder('Range ces moments dans le temps.', ['Le chant des monastères', 'Les accords de Mozart', 'Les couleurs de Debussy', 'Le jazz modal de Miles Davis'], 'Moyen Âge, XVIIIe siècle, vers 1900, puis 1959.'),
      ],
    },
  ],
  links: [['#/adventure/gaule', 'Aventure : le bourdon et les modes des Gaulois'], ['#/adventure/inde', 'Aventure : les ragas de l’Inde'], ['#/piece/debussy-clair-de-lune', 'Écouter le Clair de lune de Debussy']],
  visit: { say: 'Un mode, c’est une gamme et sa maison. On change de maison, et la lumière change !', ask: 'Écoutez les deux : est-ce que la mélodie a changé ?', reply: 'Non, seulement le bourdon, en dessous. Mêmes notes, autre maison !', hear: ['maison', 1] },
};

export default [intervalles, accords, suites, modes];
export { BLUES, CADENCES, cadence, DORIAN, inMode, MODAL, POP, TONAL };
