// Quartier 3 — Les ateliers : les figures de style, composer.
import { any, backwards, byHand, demo, drum, fade, harmony, inOrder, join, late, mirror, part, Q, rest, shift, song, stretch, tune } from '../write.js';
import { formFig } from '../figs.js';

const CELL = tune('C4 E4 G4 E4');
const REPEAT = song(0.34, [part('piano', join(CELL, CELL, CELL, tune('C4:4')), 'le motif', 0.7), drum('tambour', 'Xxxx', 'la pulsation', { times: 4, vel: 0.3 })], { bar: 4 });
const MARCH = song(0.34, [part('piano', tune('C4 E4 G4 E4 | D4 F4 A4 F4 | E4 G4 B4 G4 | C5:4'), 'le motif, de plus en plus haut', 0.7), drum('tambour', 'Xxxx', 'la pulsation', { times: 4, vel: 0.3 })], { bar: 4 });

const MOTIF = tune('D4 F4 G4 A4:2 G4:3');
const SHAPES = [
  ['En miroir', mirror(MOTIF, 67), 'Ce qui montait descend, ce qui descendait monte, comme dans l’eau d’un lac.'],
  ['À l’envers, de la fin au début', backwards(MOTIF), 'On lit le motif de droite à gauche : c’est le rétrograde.'],
  ['En durées doublées', stretch(MOTIF, 2), 'Les mêmes notes, deux fois plus longues : c’est l’augmentation.'],
  ['En durées coupées en deux', stretch(MOTIF, 0.5), 'Les mêmes notes, deux fois plus vite : c’est la diminution.'],
];
const shapeSong = (notes) => song(0.3, [part('harpe', join(MOTIF, rest(1)), 'le motif', 0.8), part('celesta', late(notes, MOTIF.beats + 1), 'sa transformation', 0.7)]);

const ORNAMENTS = [
  ['Le trille', tune('G4:2 A4:2 B4:0.25 C5:0.25 B4:0.25 C5:0.25 B4:0.25 C5:0.25 B4:0.25 C5:0.25 B4:0.25 C5:0.25 A4:0.25 B4:0.25 G4:3'), 'Deux notes voisines, très vite, l’une après l’autre : ça scintille.'],
  ['Le mordant', tune('G4:0.2 F#4:0.2 G4:1.6 A4:0.2 G4:0.2 A4:1.6 B4:0.2 A4:0.2 B4:1.6 G4:2'), 'Une petite morsure : la note, sa voisine, la note.'],
  ['L’appoggiature', tune('A4 G4 B4 A4 C5 B4 A4 G4:2'), 'On s’appuie sur la note d’à côté avant d’arriver sur la bonne.'],
  ['La mélodie toute nue', tune('G4:2 A4:2 B4:2 G4:2'), 'Aucun ornement : seulement les notes principales.'],
];
const ornament = ([name, notes]) => song(0.42, [part('clavecin', notes, name.toLowerCase(), 0.7)]);

const STORM = song(0.16, [part('piano', fade(tune('C5 B4 A4 G4 F4 Eb4 D4 C4 B3 Ab3 G3 F3 Eb3 D3 C3 B2 | C3:4 - - - - | C5 B4 A4 G4 F4 Eb4 D4 C4 B3 Ab3 G3 F3 Eb3 D3 C3 B2 | C2:8'), 0.5, 0.95), 'la pluie, puis le tonnerre', 0.8), { ...drum('grandTambour', '----------------X-x-xxX---------x-----X-xXX-', 'le tonnerre', { vel: 0.7 }) }], { flats: true });
const BIRD = song(0.13, [part('flute', tune('G5 A5 G5 A5 G5 - - - C6 G5 C6 G5 - - - - E5 G5 C6 E6:3 - - - G5 A5 G5 A5 G5 - - - E6 C6 E6 C6 E6:4'), 'un oiseau', 0.6)]);
const NIGHT = song(0.6, [part('celesta', tune('E5 - B4 - | C5 - G4 - | A4 - E4 - | B4:4'), 'les étoiles', 0.6), harmony('Am C Am Em', { len: 4, vel: 0.2 })]);
const PICTURES = [['Un orage', STORM, 'De longues descentes rapides, et un tambour qui gronde.'], ['Un oiseau', BIRD, 'Des notes aiguës, courtes, répétées, avec des silences.'], ['Une nuit étoilée', NIGHT, 'Peu de notes, aiguës et espacées, et beaucoup de silence.']];

const QUESTION = tune('C4 E4 G4 A4 | G4:3 -');
const ANSWER = tune('A4 G4 F4 D4 | C4:3 -');
const ROUND = tune('G4 A4 B4 G4 | D5:2 B4:2 | B4 A4 G4 B4 | D4:2 G4:2');

const figures = {
  id: 'figures', quarter: 'ateliers', name: 'Les figures de style', room: 'La galerie des miroirs', color: '#e0679a',
  intro: 'Avec quatre notes, on peut faire cent choses : les répéter, les retourner, les étirer… Entre, mais attention aux reflets !',
  savoirs: [
    {
      id: 'repetition', title: 'Répéter, et grimper en répétant',
      text: ['Le premier outil du compositeur est tout simple : *répéter*. Une idée entendue une seule fois s’envole. Entendue deux fois, elle devient un souvenir. Trois fois, on l’attend !', 'Mais on peut répéter en montant ou en descendant à chaque fois : c’est une *marche*. Le dessin reste le même, seule la hauteur change. L’oreille est à la fois rassurée et surprise.'],
      demos: [demo('Le motif répété', REPEAT), demo('Le motif en marche', MARCH)],
      more: 'Les orateurs connaissent la même astuce : répéter le début d’une phrase s’appelle une anaphore. En musique, une marche se fait souvent trois fois, pas plus : à la quatrième, l’oreille a tout deviné. Dans une marche mélodique, chaque reprise commence souvent un degré plus haut ou plus bas.',
      words: [['motif', 'une toute petite idée musicale, facile à reconnaître'], ['marche', 'un motif répété en montant ou en descendant à chaque fois']],
      qs: [
        () => { const m = Math.random() < 0.5; return Q('Que fait le motif ?', m ? 'Il se répète en grimpant : c’est une marche' : 'Il se répète à la même hauteur', [m ? 'Il se répète à la même hauteur' : 'Il se répète en grimpant : c’est une marche', 'Il est différent à chaque fois'], m ? 'Même dessin, un peu plus haut à chaque fois.' : 'Trois fois exactement les mêmes notes.', { hear: m ? MARCH : REPEAT }); },
        Q('Pourquoi répéter une idée ?', 'Pour que l’oreille la reconnaisse et s’en souvienne', ['Pour laisser aux musiciens le temps de se reposer', 'Pour que le morceau sonne de plus en plus fort'], 'On ne peut aimer retrouver une mélodie que si on l’a déjà entendue.'),
        byHand('Voici un motif : Do, Mi, Ré. Continue la marche en partant de Ré.', [60, 62, 64, 65, 67, 69], [62, 65, 64], 'Même dessin, une marche plus haut : Ré, Fa, Mi.'),
      ],
    },
    {
      id: 'dialogue', title: 'Question, réponse, écho, canon',
      text: ['La musique sait discuter. Une phrase reste en l’air : c’est la *question*. Une autre lui ressemble, mais se pose : c’est la *réponse*. Et si l’on redit la même chose, plus doucement, c’est l’*écho*.', 'Dans un *canon*, tout le monde chante la même mélodie, mais chacun part à son tour. Elle se superpose à elle-même… et ça marche ! Frère Jacques est le canon le plus célèbre.'],
      demos: [demo('Question et réponse', song(0.4, [part('flute', join(QUESTION, rest(8)), 'la question', 0.7), part('luth', late(ANSWER, 8), 'la réponse', 0.8)], { bar: 4 })), demo('Écho', song(0.4, [part('flute', join(QUESTION, rest(8)), 'la phrase', 0.8), part('flute', late(QUESTION, 8), 'l’écho', 0.25)], { bar: 4 })), demo('Un canon à deux voix', song(0.4, [part('piano', join(ROUND, ROUND), 'la première voix', 0.65), part('flute', late(join(ROUND, ROUND), 4), 'la deuxième voix, un peu après', 0.6)], { bar: 4 }))],
      more: 'Une fugue est une cousine savante du canon : un thème, le sujet, entre dans une voix, puis dans une autre à une hauteur différente, pendant que la première continue. Bach en était le grand maître. Pour écrire un canon, on compose la mélodie morceau par morceau, en vérifiant que chaque nouveau morceau va bien avec le précédent.',
      words: [['canon', 'une même mélodie chantée par plusieurs voix qui partent l’une après l’autre'], ['fugue', 'une pièce où un thème passe d’une voix à l’autre, à des hauteurs différentes']],
      qs: [
        Q('Dans un canon, les voix chantent…', 'la même mélodie, en partant l’une après l’autre', ['des mélodies différentes, en partant ensemble', 'toujours à l’unisson'], 'Comme dans Frère Jacques.'),
        Q('Qu’entends-tu ?', 'Un canon', ['Une question et sa réponse', 'Un écho'], 'La deuxième voix suit la première, avec la même mélodie, et elles se mélangent.', { hear: song(0.4, [part('violon', join(ROUND, ROUND), 'la première voix', 0.55), part('roseau', late(join(ROUND, ROUND), 4), 'la deuxième voix', 0.6)], { bar: 4 }) }),
        Q('Que fait la deuxième phrase ?', 'Un écho', ['Un canon', 'Une marche'], 'La même phrase revient, bien plus doucement.', { hear: song(0.4, [part('trompette', join(QUESTION, rest(8)), 'la phrase', 0.7), part('trompette', late(QUESTION, 8), 'l’écho', 0.18)]) }),
        Q('Comment une réponse se termine-t-elle le plus souvent ?', 'Elle se pose, sur la maison', ['Elle reste en l’air', 'Elle s’arrête au milieu d’une note'], 'La question ouvre, la réponse referme.'),
      ],
    },
    {
      id: 'miroir', title: 'Les jeux de miroir',
      text: ['Prends un motif. Retourne-le comme dans l’eau : ce qui montait descend. C’est le *miroir*, ou renversement. Lis-le de la fin au début : c’est le *rétrograde*. Double toutes les durées : c’est l’*augmentation*. Coupe-les en deux : c’est la *diminution*.', 'Une seule idée en donne ainsi quatre ou cinq. L’oreille ne remarque pas toujours le jeu, mais elle sent que tout est de la même famille.'],
      demos: SHAPES.map(([name, notes]) => demo(name, shapeSong(notes))),
      more: 'Bach a écrit un canon que l’on peut jouer du début à la fin et de la fin au début en même temps : on l’appelle le canon du crabe, dans L’Offrande musicale. Le mot « rétrograde » veut dire « qui marche en arrière ». Au XXe siècle, Schoenberg a fait de ces quatre formes (droite, miroir, rétrograde, miroir du rétrograde) la base de sa façon de composer.',
      words: [['rétrograde', 'une mélodie lue de la fin au début'], ['augmentation', 'une mélodie dont toutes les durées sont allongées'], ['diminution', 'une mélodie dont toutes les durées sont raccourcies']],
      qs: [
        ...[0, 1].map(() => () => { const [good, notes, why] = any(SHAPES); return Q('Comment la harpe a-t-elle été imitée ?', good, SHAPES.map((s) => s[0]).filter((x) => x !== good), why, { hear: shapeSong(notes) }); }),
        byHand('Voici un motif : Do, Mi, Sol, La. Joue-le à l’envers, de la fin au début.', [60, 62, 64, 65, 67, 69], [69, 67, 64, 60], 'La, Sol, Mi, Do : le rétrograde.'),
        byHand('Ce motif monte : Sol, La, Do. Joue son miroir à partir de Sol : les mêmes distances, mais vers le bas.', [60, 62, 64, 65, 67, 69, 72], [67, 65, 62], 'Un ton, puis trois demi-tons : Sol, Fa, Ré.'),
      ],
    },
    {
      id: 'ornements', title: 'Les bijoux de la mélodie',
      text: ['Une mélodie peut porter des bijoux : ce sont les *ornements*. Le *trille* fait scintiller deux notes voisines. Le *mordant* est une petite morsure. L’*appoggiature* s’appuie sur la note d’à côté avant d’arriver.', 'Au temps du clavecin, dont le son s’éteint vite, les ornements aidaient les notes à durer. En Inde, en Irlande ou chez les chanteurs arabes, orner est tout un art, et souvent il ne s’écrit pas.'],
      demos: [ORNAMENTS[3], ORNAMENTS[0], ORNAMENTS[1], ORNAMENTS[2]].map((o) => demo(o[0], ornament(o))),
      more: 'On les note par de petits signes au-dessus des notes : tr pour le trille, un petit zigzag pour le mordant. Chaque époque a ses habitudes : au temps de Bach, un trille commence souvent par la note du dessus. Le glissando, qui glisse d’une note à l’autre sans marche, est un bijou que le violon, la voix ou le trombone portent très bien.',
      words: [['ornement', 'une petite note ajoutée pour décorer une mélodie'], ['trille', 'deux notes voisines qui alternent très vite'], ['appoggiature', 'une note voisine sur laquelle on s’appuie avant la vraie note'], ['glissando', 'glisser d’une note à l’autre sans marches']],
      qs: [
        ...[0, 1].map(() => () => { const o = any(ORNAMENTS); return Q('Quel bijou entends-tu ?', o[0], ORNAMENTS.map((x) => x[0]).filter((x) => x !== o[0]), o[2], { hear: ornament(o) }); }),
        Q('Un trille, c’est…', 'deux notes voisines qui alternent très vite', ['trois notes jouées exactement ensemble', 'une note qui descend jusqu’au silence'], 'On le note tr au-dessus de la note.'),
        Q('Pourquoi les clavecinistes aimaient-ils tant les ornements ?', 'Le son du clavecin s’éteint vite : les ornements le font durer', ['Le clavecin n’a que cinq notes : les ornements en ajoutent', 'Les partitions étaient trop courtes : il fallait les remplir'], 'Un trille relance le son encore et encore.'),
      ],
    },
    {
      id: 'peindre', title: 'Peindre avec des sons',
      text: ['Une descente rapide : la pluie. Un roulement grave : le tonnerre. Deux notes aiguës qui sautillent : un oiseau. Sans un mot, la musique sait *peindre*.', 'Vers 1720, *Vivaldi* a mis dans Les Quatre Saisons des oiseaux, un orage, un chien qui aboie et des gens qui glissent sur la glace. Le secret : choisir une ou deux qualités de l’image (rapide ? haut ? lourd ?) et les donner aux notes.'],
      demos: PICTURES.map(([name, score]) => demo(name, score)),
      more: 'À la Renaissance, les compositeurs de madrigaux dessinaient chaque mot : une montée pour « ciel », une descente pour « larmes ». On appelle cela le figuralisme. Plus tard, Beethoven a prévenu, pour sa symphonie Pastorale, qu’elle était « plutôt expression du sentiment que peinture ». Peindre la pluie ou ce que l’on ressent sous la pluie : à toi de choisir.',
      words: [['figuralisme', 'imiter avec les notes ce que disent les mots'], ['musique descriptive', 'une musique qui raconte ou peint quelque chose de précis']],
      qs: [
        ...[0, 1].map(() => () => { const [name, score, why] = any(PICTURES); return Q('Quel tableau est-ce ?', name, PICTURES.map((p) => p[0]).filter((x) => x !== name), why, { hear: score }); }),
        Q('Qui a mis des oiseaux et un orage dans Les Quatre Saisons ?', 'Vivaldi', ['Mozart', 'Debussy'], 'Ces quatre concertos pour violon ont été publiés en 1725.'),
        Q('Pour peindre une grosse bête très lourde, tu choisirais plutôt…', 'des notes graves et lentes', ['des notes aiguës et rapides', 'un trille léger'], 'On donne aux notes les qualités de l’image : grave et lent, comme de gros pas.'),
      ],
    },
  ],
  links: [['#/adventure/grece', 'Aventure : le canon de la Grèce'], ['#/adventure/bibliotheque', 'Aventure : thème et miroir dans la bibliothèque'], ['#/memory', 'Exercer sa mémoire des motifs']],
  visit: { say: 'On peut prendre une petite mélodie et la mettre en miroir, à l’envers, ou au ralenti.', ask: 'Qu’est-ce que la deuxième voix fait à la mélodie de la harpe ?', reply: 'Elle la joue en miroir : ce qui monte descend !', hear: ['miroir', 0] },
};

const FOUR = tune('G4:0.7 G4:0.7 G4:0.7 Eb4:3 -');
const grow = join(tune('C5 B4 C5:2'), tune('D5 C5 D5:2'), tune('E5 D5 C5 B4'), tune('A4:3 -'));
const PHRASE_A = tune('G4 E4 G4 C5 | B4 A4 G4:2 | A4 F4 A4 D5 | G4:4');
const PHRASE_B = tune('A4:2 C5:2 | E5:2 C5:2 | B4:2 A4:2 | G#4:4');
const A_CHORDS = 'C G:2 C:2 F:2 G:2 C';
const B_CHORDS = 'Am Am Dm E';
const section = (melody, chords, instrument = 'piano') => ({ melody, chords, instrument });
const A = section(PHRASE_A, A_CHORDS);
const B = section(PHRASE_B, B_CHORDS, 'violon');
const C = section(tune('E4 E4 F4 G4 | A4 A4 G4:2 | F4 F4 E4 D4 | G4:4'), 'C F Dm G', 'flute');
/** Assemble des parties en un morceau : chaque partie garde son instrument. */
const form = (list, pulse = 0.26) => {
  const names = [...new Set(list)];
  const letter = (s) => (s === A ? 'A' : s === B ? 'B' : 'C');
  return song(pulse, [...names.map((s) => part(s.instrument, join(...list.map((x) => (x === s ? s.melody : rest(16)))), `la partie ${letter(s)}`, s === B ? 0.5 : 0.65)), harmony(list.map((s) => s.chords).join(' '), { vel: 0.26 })], { bar: 16 });
};
const VARIED = song(0.27, [part('piano', join(PHRASE_A, tune('G4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 B4:0.5 C5 | B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:2 | A4:0.5 G4:0.5 F4:0.5 G4:0.5 A4:0.5 C5:0.5 D5 | G4:4')), 'le thème, puis une variation', 0.65), harmony(`${A_CHORDS} ${A_CHORDS}`, { vel: 0.28 })], { bar: 16 });
const FORMS = [['A B A', form([A, B, A]), 'Une idée, une autre, et le retour de la première.'], ['A B A C A : un rondo', form([A, B, A, C, A], 0.2), 'Le refrain A revient toujours entre des couplets différents.'], ['A A′ : un thème et sa variation', VARIED, 'La même mélodie revient, avec plus de notes.']];

const NICE = song(0.4, [part('flute', tune('E4:2 F4 G4 | A4:2 G4:2 | C5:2 B4 A4 | G4:3 - | F4:2 E4 D4 | C4:4'), 'une ligne avec un sommet', 0.7)], { bar: 4 });
const WILD = song(0.4, [part('flute', tune('E4 C5 D4 B4 | F4 A4 C4 G4 | D5 E4 B4 D4 | A4 C4 E5 F4 | C5 D4 G4 B3 | A4:4'), 'des sauts partout', 0.7)], { bar: 4 });

const TOP = tune('E4:2 F4:2 | G4:2 A4:2 | G4:2 F4:2 | E4:4');
const CONTRARY = song(0.45, [part('flute', shift(TOP, 12), 'la voix du haut', 0.6), part('violon', tune('C4:2 A3:2 | G3:2 F3:2 | G3:2 B3:2 | C4:4'), 'la voix du bas', 0.55)], { bar: 4 });
const PARALLEL = song(0.45, [part('flute', shift(TOP, 12), 'la voix du haut', 0.6), part('violon', tune('C4:2 D4:2 | E4:2 F4:2 | E4:2 D4:2 | C4:4'), 'la voix du bas', 0.55)], { bar: 4 });

const composer = {
  id: 'composer', quarter: 'ateliers', name: 'Composer', room: 'La table du compositeur', color: '#f0a03c',
  intro: 'Du papier, un crayon, une gomme… et plein de boulettes par terre. C’est ici qu’on invente. Assieds-toi !',
  savoirs: [
    {
      id: 'graine', title: 'Une graine, puis une phrase',
      text: ['Un morceau commence souvent par une graine minuscule : un *motif*, trois ou quatre notes. Beethoven a bâti le premier mouvement de sa *Cinquième Symphonie* sur quatre notes : trois courtes, une longue.', 'Pour faire pousser la graine, on la répète, on la change un peu, on la fait monter. Puis on respire : cela fait une *phrase*. Souvent, une première phrase pose une question, et la seconde y répond.'],
      demos: [demo('Trois courtes, une longue', song(0.42, [part('violon', join(FOUR, tune('F4:0.7 F4:0.7 F4:0.7 D4:4')), 'le motif de Beethoven', 0.75)], { flats: true })), demo('Une graine qui pousse', song(0.36, [part('piano', grow, 'le motif, répété, monté, changé', 0.7), harmony('C G C:3 E:1 Am', { vel: 0.28 })], { bar: 4 }))],
      toy: { type: 'grille', text: 'Plante ta graine : une note par colonne. Fais tourner, écoute, change une note, recommence.', instrument: 'piano', midis: [60, 62, 64, 67, 69, 72], start: [0, null, 2, 3, null, 2, 1, null] },
      more: 'La graine ne doit pas être compliquée ; elle doit être facile à reconnaître. Un rythme suffit parfois : dans la Cinquième de Beethoven, on retrouve le « court-court-court-long » un peu partout, même quand les notes changent. Garde le rythme et change les notes, ou l’inverse : ta phrase restera de la même famille.',
      words: [['phrase', 'une idée musicale complète, qui se termine par une respiration'], ['thème', 'la mélodie principale d’un morceau']],
      qs: [
        Q('Combien de notes a le motif de la Cinquième de Beethoven ?', '4', ['3', '6', '8'], 'Trois courtes et une longue.', { keep: true }),
        Q('Un motif, c’est…', 'une toute petite idée facile à reconnaître', ['un morceau entier, du début à la fin', 'le dernier accord d’une chanson'], 'C’est la graine : tout le reste peut en sortir.'),
        inOrder('Range du plus petit au plus grand.', ['La note', 'Le motif', 'La phrase', 'Le morceau'], 'Comme la lettre, le mot, la phrase et le livre.'),
        Q('Comment faire pousser un motif sans qu’on le perde ?', 'Garder son rythme et changer un peu ses notes', ['Tout changer à chaque fois, le rythme et les notes', 'Le jouer une seule fois, puis passer à autre chose'], 'Une partie reste, une partie change : l’oreille suit.'),
      ],
    },
    {
      id: 'formes', title: 'Le plan de la maison : les formes',
      text: ['Avant de bâtir, un architecte fait un plan. Un compositeur aussi : c’est la *forme*. On donne une lettre à chaque partie. *A B A* : une idée, une autre, puis le retour de la première.', 'Dans un *rondo*, le refrain A revient sans cesse : A B A C A. Dans un *thème et variations*, c’est toujours la même mélodie, mais déguisée. Et une chanson alterne souvent *couplets* et *refrains*.'],
      fig: () => formFig(['A', 'B', 'A', 'C', 'A'], { A: 'refrain', B: 'couplet 1', C: 'couplet 2' }),
      demos: FORMS.map(([name, score]) => demo(name, score)),
      more: 'La forme sonate, chère à Haydn, Mozart et Beethoven, raconte une histoire : deux thèmes se présentent, sont mis à l’épreuve au milieu, puis reviennent réconciliés dans la même tonalité. Beaucoup de chansons ajoutent un pont, une partie qu’on n’entend qu’une fois, juste avant le dernier refrain, pour le rendre plus beau.',
      words: [['forme', 'le plan d’un morceau : l’ordre de ses parties'], ['rondo', 'une forme où le refrain revient entre des couplets différents'], ['variation', 'une mélodie qui revient, déguisée'], ['refrain', 'la partie d’une chanson qui revient, avec les mêmes paroles'], ['pont', 'une partie de chanson qu’on n’entend qu’une fois, avant le dernier refrain']],
      qs: [
        ...[0, 1].map(() => () => { const f = any(FORMS); return Q('Écoute bien ce qui revient. Quel est le plan ?', f[0], FORMS.map((x) => x[0]).filter((x) => x !== f[0]), f[2], { hear: f[1] }); }),
        Q('Dans un rondo A B A C A, combien de fois entend-on le refrain ?', '3', ['1', '2', '5'], 'A revient trois fois.', { keep: true, fig: formFig(['A', 'B', 'A', 'C', 'A']) }),
        inOrder('Range les parties d’une chanson toute simple.', ['L’introduction', 'Le premier couplet', 'Le refrain', 'Le deuxième couplet', 'Le dernier refrain'], 'Les paroles des couplets changent, le refrain revient.'),
      ],
    },
    {
      id: 'melodie', title: 'Les secrets d’une belle ligne',
      text: ['Il n’y a pas de recette pour une belle mélodie, mais il y a des habitudes qui aident. Avance surtout par *petits pas*, avec quelques sauts bien choisis. Après un grand saut, reviens doucement en sens inverse.', 'Donne-lui un *sommet* : une note plus haute que toutes les autres, qu’on n’entend qu’une fois. Et surtout, laisse-la *respirer*. Le meilleur test est de la chanter.'],
      demos: [demo('Une ligne avec un sommet', NICE), demo('Des sauts partout', WILD)],
      toy: { type: 'grille', text: 'Dessine une colline : monte par petits pas, touche ton sommet une seule fois, redescends.', instrument: 'flute', midis: [60, 62, 64, 65, 67, 69, 71, 72], start: [0, 1, 2, 4, 5, 4, 2, 1] },
      more: 'Regarde le dessin de la musique pendant que tu l’écoutes : une belle ligne ressemble souvent à une colline ou à une vague. Le sommet arrive fréquemment après le milieu. Bien sûr, un compositeur peut faire l’inverse exprès : une mélodie pleine de sauts peut être drôle, folle ou inquiétante.',
      words: [['sommet', 'la note la plus haute d’une mélodie, souvent la plus émouvante'], ['mouvement conjoint', 'avancer de note en note, sans sauter']],
      qs: [
        () => { const n = Math.random() < 0.5; return Q('Quelle sorte de ligne entends-tu ?', n ? 'Une ligne facile à chanter' : 'Une ligne pleine de sauts', [n ? 'Une ligne pleine de sauts' : 'Une ligne facile à chanter'], n ? 'Des petits pas, et un seul sommet.' : 'La voix devrait bondir à chaque note : essaie de la chanter !', { hear: n ? NICE : WILD }); },
        Q('Après un grand saut vers le haut, on aime souvent…', 'redescendre par petits pas', ['sauter encore plus haut', 'répéter la même note jusqu’à la fin'], 'Le saut crée un vide, les petits pas le remplissent.'),
        Q('Le sommet d’une mélodie, c’est…', 'sa note la plus haute', ['sa première note', 'sa note la plus longue'], 'On l’entend de préférence une seule fois : elle est précieuse.'),
        Q('Quel est le meilleur moyen de tester ta mélodie ?', 'La chanter', ['Compter ses notes', 'La jouer très fort'], 'Si ta voix la suit facilement, les autres la retiendront.'),
      ],
    },
    {
      id: 'voix', title: 'Deux mélodies ensemble : le contrepoint',
      text: ['Faire marcher deux mélodies en même temps, c’est l’art du *contrepoint*. Chacune doit être belle toute seule, et les deux doivent bien s’entendre.', 'L’astuce la plus sûre est le *mouvement contraire* : quand l’une monte, l’autre descend. On les distingue alors très bien. Si elles bougent toujours dans le même sens, à la même distance, elles se collent : on n’entend plus qu’une grosse mélodie.'],
      demos: [demo('Mouvement contraire', CONTRARY), demo('Mouvement parallèle', PARALLEL)],
      more: 'Le mot vient du latin punctus contra punctum, « point contre point », c’est-à-dire note contre note. Les règles anciennes interdisent deux quintes ou deux octaves de suite entre les mêmes voix : elles fusionnent trop, et on perd une mélodie en route. Pourtant, les guitaristes de rock font des quintes parallèles toute la journée, et c’est justement ce son épais qu’ils cherchent.',
      words: [['contrepoint', 'l’art de faire chanter plusieurs mélodies ensemble'], ['mouvement contraire', 'une voix monte pendant que l’autre descend'], ['polyphonie', 'plusieurs mélodies différentes en même temps']],
      qs: [
        () => { const c = Math.random() < 0.5; return Q('Comment bougent les deux voix ?', c ? 'En sens contraire' : 'Dans le même sens', [c ? 'Dans le même sens' : 'En sens contraire'], c ? 'Quand l’une monte, l’autre descend.' : 'Elles montent et descendent ensemble, à la même distance.', { hear: c ? CONTRARY : PARALLEL }); },
        Q('« Contrepoint » veut dire…', 'note contre note', ['sans aucune note', 'le contraire de la musique'], 'Les notes s’appelaient des points : punctus contra punctum.'),
        Q('Pourquoi le mouvement contraire est-il si utile ?', 'On entend bien les deux mélodies', ['C’est plus facile à jouer fort', 'Il évite d’avoir à compter'], 'Si elles bougent toujours ensemble, elles se confondent.'),
      ],
    },
    {
      id: 'regles', title: 'Les règles, et le droit d’y désobéir',
      text: ['Composer, c’est doser deux choses. Assez de *ressemblance* pour qu’on s’y retrouve, assez de *contraste* pour qu’on ne s’ennuie pas. Fort et doux, plein et vide, connu et nouveau.', 'Et les règles ? Elles racontent ce que des musiciens ont aimé, à une époque, dans un pays. Apprends-les : elles t’aideront. Ensuite, essaie de les casser *exprès*, et écoute. C’est ainsi que la musique avance.'],
      demos: [demo('Tout pareil', song(0.3, [part('piano', join(...Array(6).fill(tune('C4 E4 G4 E4'))), 'toujours la même chose', 0.6)], { bar: 4 })), demo('Tout différent', song(0.3, [part('piano', tune('C4 Bb4 E3 F#5 | A3:2 C#5 G4 | Eb5 B3 F4:2 | D5 Ab3 C5 E4 | F#3:2 Bb5 D4 | G5 C#4 A4:2'), 'jamais la même chose', 0.6)], { bar: 4 })), demo('Un peu des deux', song(0.3, [part('piano', tune('C4 E4 G4 E4 | C4 E4 A4 E4 | D4 F4 B4 F4 | C5:2 G4:2 | A4 F4 D4 F4 | C4:4'), 'ça change, et on reconnaît', 0.65), harmony('C Am G C F C', { vel: 0.26 })], { bar: 4 }))],
      more: 'Se donner une contrainte rend souvent plus inventif : n’utilise que trois notes, ou écris une mélodie qui ne redescend jamais. Au début des années 1950, György Ligeti a composé une suite de onze pièces, Musica ricercata. La première n’utilise que la note La, à toutes les octaves, et garde un Ré pour la toute fin !',
      words: [['contraste', 'une différence qui réveille l’oreille'], ['contrainte', 'une règle qu’on se donne exprès pour inventer autrement']],
      qs: [
        Q('Un bon dosage, pour garder l’oreille éveillée, c’est…', 'un peu de déjà entendu et un peu de nouveau', ['toujours la même chose', 'jamais deux fois la même chose'], 'Trop pareil, on s’ennuie ; trop différent, on se perd.'),
        Q('Les règles de composition…', 'changent selon les époques et les pays', ['sont les mêmes partout et pour toujours', 'ne servent à rien'], 'Deux quintes de suite étaient interdites en classe de contrepoint. Le rock en fait des refrains.'),
        Q('Se donner une contrainte, par exemple trois notes seulement, cela…', 'oblige à trouver des idées nouvelles', ['empêche de composer un vrai morceau', 'rend toujours la musique triste'], 'Avec peu de notes, on joue sur le rythme, les nuances, les silences.'),
      ],
    },
  ],
  links: [['#/piano', 'Inventer au piano libre'], ['#/adventure/pirates', 'Aventure : couplets et refrains chez les pirates'], ['#/piece/mozart-ah-vous-dirai-je', 'Écouter un thème de Mozart']],
  visit: { say: 'Un morceau a un plan, comme une maison. On donne une lettre à chaque partie.', ask: 'Quel est le plan de ce morceau ?', reply: 'A, B, A : une idée, une autre, et la première revient !', hear: ['formes', 0] },
};

export default [figures, composer];
export { CONTRARY, FORMS, NIGHT, ORNAMENTS, PICTURES };
