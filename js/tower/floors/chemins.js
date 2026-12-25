// Quartier 4 — Les chemins : le bourdon, la musique minimaliste, l'histoire de la musique.
import { any, bend, byHand, deg, demo, drum, fade, harmony, inOrder, join, late, loop, part, Q, shift, song, stretch, tune } from '../write.js';
import { stringFig, timelineFig } from '../figs.js';

const AIR = deg('dorien', 62, '1:2 3 4 | 5:3 4 | 3 4 5 7 | 5:4 | 7 5 4 3 | 2 3 1:2 | 1:4');
const BAG = song(0.38, [part('flute', AIR, 'la mélodie', 0.7)], { bar: 4 });
const droned = (midis, name) => song(0.38, [part('flute', AIR, 'la mélodie', 0.7)], { bar: 4, drone: [{ midis, vel: 0.6, name }] });
const beat = (gap) => song(1, [part('diapason', Object.assign([{ midi: 57, at: 0, len: 5 }, { midi: 57 + 12 * Math.log2((220 + gap) / 220), at: 0, len: 5 }], { beats: 5 }), 'deux sons presque pareils', 0.4)]);

const drone = {
  id: 'drone', quarter: 'chemins', name: 'La musique qui drone', room: 'La crypte du bourdon', color: '#a08a5a',
  intro: 'Mmmmmmmm… Tu sens le sol qui vibre ? Ici, une note dure depuis très, très longtemps. Et elle n’a pas fini.',
  savoirs: [
    {
      id: 'bourdon', title: 'Une note qui ne s’arrête pas',
      text: ['Un *bourdon* est une note tenue, ou répétée, pendant que la mélodie se promène au-dessus. En anglais, on dit *drone*, comme le bruit d’une abeille mâle. Bourdon, abeille : les deux langues ont eu la même idée !', 'La *cornemuse* a des tuyaux exprès pour cela. La *vielle à roue* frotte une corde sans fin. En Inde, la *tanpura* ne joue que le bourdon. Et le *didgeridoo* des Aborigènes d’Australie en fait toute une musique.'],
      demos: [demo('Le bourdon tout seul', song(1, [], { drone: [{ midis: [38, 50], to: 5, vel: 0.7 }] })), demo('Avec une mélodie dessus', droned([38, 50], 'le bourdon : Ré')), demo('La tanpura', song(0.5, [part('tanpura', loop(tune('A2:2 D3:2 D3:2 D2:2'), 24), 'la tanpura', 0.7)]))],
      toy: { type: 'pads', text: 'Allume le bourdon et joue très lentement. Écoute chaque note se frotter ou se fondre.', instrument: 'flute', midis: [62, 64, 65, 67, 69, 71, 72, 74], drone: [38, 50] },
      more: 'Les cornemuseurs remplissent un sac d’air pour que le son ne s’arrête jamais. Les joueurs de didgeridoo, eux, respirent par le nez pendant qu’ils soufflent avec les joues : c’est la respiration circulaire. Les orgues ont aussi un jeu très doux appelé bourdon, et la plus grosse cloche d’une cathédrale porte le même nom.',
      words: [['bourdon', 'une note tenue sous toute la mélodie ; « drone » en anglais'], ['respiration circulaire', 'inspirer par le nez tout en soufflant avec les joues, pour que le son ne s’arrête jamais']],
      qs: [
        Q('Un bourdon, en musique, c’est…', 'une note tenue sous la mélodie', ['une note très aiguë et très courte', 'un morceau très rapide'], 'Elle dure, dure, dure, et la mélodie se promène au-dessus.'),
        Q('Quel instrument a des tuyaux exprès pour le bourdon ?', 'La cornemuse', ['La trompette', 'Le xylophone'], 'Ses grands tuyaux tiennent une note sans arrêt.'),
        () => { const w = Math.random() < 0.5; return Q('Y a-t-il un bourdon ?', w ? 'Oui, une note grave ne s’arrête jamais' : 'Non, la mélodie est toute seule', [w ? 'Non, la mélodie est toute seule' : 'Oui, une note grave ne s’arrête jamais'], w ? 'Le Ré est tenu du début à la fin.' : 'Rien en dessous : la mélodie flotte.', { hear: w ? droned([38, 50], 'le bourdon : Ré') : BAG }); },
        Q('En Inde, quel instrument tient le bourdon ?', 'La tanpura', ['Le tabla', 'La flûte bansuri'], 'Ses quatre cordes tournent doucement, du début à la fin du concert.'),
      ],
    },
    {
      id: 'effet', title: 'Ce que le bourdon change',
      text: ['Sans bourdon, ton oreille choisit sa maison toute seule. Avec un bourdon, plus de doute : *la maison, c’est lui*. Chaque note de la mélodie est alors mesurée par rapport à lui.', 'Certaines notes se fondent dans le bourdon : l’octave, la quinte. D’autres frottent : la seconde, la septième. La mélodie devient un voyage entre *repos* et *frottement*, sans changer un seul accord.'],
      demos: [demo('Sans bourdon', BAG), demo('Bourdon de Ré', droned([38, 50], 'le bourdon : Ré')), demo('Bourdon de Sol', droned([43, 55], 'le bourdon : Sol')), demo('Bourdon de Ré et La', droned([38, 45, 50], 'le bourdon : Ré et La'))],
      more: 'Le bourdon le plus courant est double : une note et sa quinte. Comme il n’a pas de tierce, il n’est ni majeur ni mineur ; c’est la mélodie qui décidera. Un musicien qui joue longtemps sur un bourdon apprend à placer ses notes à la perfection, car la moindre fausse note se met à battre.',
      words: [['quinte à vide', 'une fondamentale et sa quinte, sans tierce : ni majeur, ni mineur']],
      qs: [
        Q('À quoi sert un bourdon ?', 'Il installe la maison : on entend chaque note par rapport à lui', ['Il donne le départ : quand il se tait, tout le monde peut commencer', 'Il fait accélérer la mélodie, un peu plus à chaque tour'], 'Change le bourdon, et la même mélodie change de couleur.'),
        Q('Sur un bourdon de Ré, quelle note se repose le mieux ?', 'Ré', ['Mi', 'Do♯'], 'La même note, plus haut : elle se fond complètement.'),
        Q('Un bourdon fait de Ré et La est…', 'ni majeur, ni mineur', ['majeur', 'mineur'], 'Il lui manque la tierce, celle qui donne la couleur.'),
        byHand('Le bourdon est un Ré. Joue la note qui est une quinte au-dessus.', [62, 64, 65, 67, 69, 71, 72, 74], [69], 'Ré, Mi, Fa, Sol, La : la quinte est La.'),
      ],
    },
    {
      id: 'harmoniques', title: 'Un son en cache d’autres',
      text: ['Pince une corde. Elle vibre en entier, mais aussi *en deux*, en trois, en quatre morceaux, tout à la fois ! Tu entends donc une note grave et, cachées dedans, beaucoup d’autres : les *harmoniques*.', 'C’est leur dosage qui fait le timbre. En Mongolie et à Touva, des chanteurs savent faire sortir un harmonique par-dessus leur voix grave : une seule personne, *deux notes*. C’est le *chant diphonique*.'],
      fig: stringFig,
      demos: [demo('Les huit premiers harmoniques de Do', song(0.5, [part('flute', Object.assign([1, 2, 3, 4, 5, 6, 7, 8].map((k, i) => ({ midi: 48 + 12 * Math.log2(k), at: i, len: 1 })), { beats: 8 }), 'les harmoniques', 0.65)], { drone: [{ midis: [48], to: 9, vel: 0.4, name: 'le son grave' }], flats: true })), demo('Un son de gorge', song(1, [part('gorge', tune('D2:5'), 'la voix grave et ses harmoniques', 0.9)]))],
      toy: { type: 'harmoniques', text: 'Allume et éteins les harmoniques, puis écoute ton son. Avec tous, il brille. Avec 1, 3, 5, 7, il sonne creux, comme une clarinette.' },
      more: 'Les harmoniques sont 2, 3, 4, 5… fois plus rapides que le son du bas. Le 2 est à l’octave, le 3 une quinte plus haut, le 5 donne une tierce majeure : l’accord majeur se cache dans chaque son ! Le 7 tombe entre deux touches du piano. Une trompette naturelle, sans pistons, ne joue que des harmoniques.',
      words: [['harmoniques', 'les sons plus aigus cachés dans chaque son, 2, 3, 4… fois plus rapides'], ['chant diphonique', 'chanter deux notes à la fois : un bourdon et un harmonique']],
      qs: [
        Q('Les harmoniques, ce sont…', 'des sons plus aigus cachés dans un son', ['des notes jouées par erreur', 'des instruments à vent'], 'Leur dosage fait le timbre.'),
        Q('Dans le chant diphonique, une personne chante…', 'deux notes à la fois', ['deux paroles à la fois', 'sans aucun son'], 'Un bourdon grave, et un harmonique qui siffle au-dessus.'),
        Q('Le deuxième harmonique vibre deux fois plus vite. Il est donc…', 'une octave plus haut', ['une tierce plus haut', 'une octave plus bas'], 'Doubler la fréquence, c’est monter d’une octave.'),
      ],
    },
    {
      id: 'battements', title: 'Ouaou-ouaou : les battements',
      text: ['Joue deux sons presque pareils, mais pas tout à fait. Ils se renforcent, puis s’annulent, puis se renforcent… On entend *ouaou, ouaou, ouaou* : ce sont des *battements*.', 'Plus les deux sons s’éloignent, plus ça bat vite. Quand ils sont exactement pareils, le battement s’arrête. C’est ainsi que les musiciens *accordent* leurs instruments, à l’oreille !'],
      demos: [demo('Deux battements par seconde', beat(2)), demo('Six battements par seconde', beat(6)), demo('Accordés', beat(0))],
      toy: { type: 'battements', text: 'Écarte les deux sons, puis accorde-les : cherche le moment où le battement s’arrête.' },
      more: 'Le calcul est simple : 220 hertz et 223 hertz font 3 battements par seconde, la différence des deux. À Bali, les instruments de métal du gamelan sont fabriqués par paires, un peu désaccordés exprès, pour que toute la musique scintille. L’accordéon « musette » fait la même chose.',
      words: [['battement', 'le « ouaou-ouaou » de deux sons presque pareils'], ['accorder', 'régler un instrument pour que ses notes soient justes']],
      qs: [
        Q('Deux sons font 440 et 444 hertz. Combien de battements par seconde ?', '4', ['2', '8', '440'], 'C’est la différence : 444 moins 440.', { keep: true }),
        Q('Quand deux cordes sont parfaitement accordées, les battements…', 's’arrêtent', ['deviennent très rapides', 'deviennent très forts'], 'Plus c’est juste, plus ça bat lentement, jusqu’à s’arrêter.'),
        () => { const f = Math.random() < 0.5; return Q('Ces deux sons sont…', f ? 'loin l’un de l’autre : ça bat vite' : 'tout proches : ça bat lentement', [f ? 'tout proches : ça bat lentement' : 'loin l’un de l’autre : ça bat vite', 'parfaitement accordés : rien ne bat'], f ? 'Six hertz d’écart : six battements par seconde.' : 'Un seul hertz d’écart : un battement par seconde.', { hear: beat(f ? 6 : 1) }); },
      ],
    },
    {
      id: 'lenteur', title: 'Habiter dans un son',
      text: ['Et si le bourdon devenait toute la musique ? Vers 1960, aux États-Unis, *La Monte Young* a écrit une pièce avec deux notes seulement, à tenir « pendant longtemps ». On appelle cela la *drone music*.', 'Au début, on croit qu’il ne se passe rien. Puis l’oreille s’ouvre : le son bouge, il respire, il a des coins et des couleurs. En France, *Éliane Radigue* a passé sa vie à fabriquer des sons qui changent si lentement qu’on ne voit pas le moment où ils ont changé.'],
      demos: [demo('Un son qui change sans qu’on s’en aperçoive', song(1, [part('cristalVoute', tune('- - - A3:7'), 'une lumière arrive', 0.35), part('sentierChoeur', tune('- - - - - E4:6'), 'une autre', 0.22)], { drone: [{ midis: [33, 45], to: 11, vel: 0.6 }] }))],
      more: 'La pièce de La Monte Young s’appelle Composition 1960 n° 7 : un Si et un Fa dièse. Éliane Radigue a d’abord travaillé avec un synthétiseur et des bandes magnétiques, puis avec des musiciens. Le rock a repris l’idée du bourdon : le groupe The Velvet Underground avait un musicien, John Cale, qui avait joué avec La Monte Young.',
      words: [['drone music', 'une musique faite de sons tenus très longtemps'], ['synthétiseur', 'un instrument qui fabrique des sons avec de l’électricité']],
      qs: [
        Q('Dans la drone music, qu’est-ce qui change ?', 'La couleur du son, très lentement', ['La mélodie, très vite', 'Rien du tout, jamais'], 'Il faut du temps pour l’entendre, et c’est là tout le plaisir.'),
        Q('Avec combien de notes La Monte Young a-t-il écrit sa pièce « à tenir longtemps » ?', '2', ['7', '12', '88'], 'Un Si et un Fa dièse : une quinte.', { keep: true }),
        Q('Comment écouter une musique qui bouge si lentement ?', 'En laissant l’oreille se promener dans le son', ['En comptant les temps, sans se tromper', 'En attendant que le refrain revienne'], 'Il n’y a pas de refrain ! On se promène dedans, comme dans un paysage.'),
      ],
    },
  ],
  links: [['#/adventure/gaule', 'Aventure : le bourdon des menhirs'], ['#/adventure/cristal', 'Aventure : résonance et battements dans la grotte'], ['#/adventure/inde', 'Aventure : la tanpura et les ragas']],
  visit: { say: 'Un bourdon, c’est une note qui ne s’arrête pas. Elle devient la maison de la mélodie.', ask: 'Deux sons presque pareils : qu’est-ce que vous entendez ?', reply: 'Ça fait ouaou-ouaou : ce sont des battements. C’est comme ça qu’on accorde un instrument !', hear: ['battements', 0] },
};

const CELL = tune('E5 G5 A5 B5 D6');
const additive = song(0.17, [part('balafon', join(...[1, 2, 3, 4, 5, 5, 4, 3, 2, 1].map((n) => loop(Object.assign(CELL.slice(0, n), { beats: n }), n * 2))), 'le motif qui grandit, puis rétrécit', 0.75)]);
const TWELVE = 'XXX-XX-X-XX-';
/** Deux paires de mains : la deuxième avance d'un cran à chaque fois. */
const phase = (shifts, times = 2) => song(0.15, [drum('mains', TWELVE, 'la première personne', { times: shifts.length * times, vel: 1 }), { instrument: 'pirateSabot', name: 'la deuxième, qui se décale', vel: 0.6, drum: true, notes: join(...shifts.map((s) => drum('mains', TWELVE.slice(s) + TWELVE.slice(0, s), '', { times }).notes)) }], { bar: 12 * times });
const PATCH = [['Un motif de 4', 'balafon', 'C4 E4 G4 E4'], ['Un motif de 6', 'piano', 'E4 - G4 A4 - G4'], ['Un motif de 3', 'celesta', 'C5 - G4'], ['Un motif de 8', 'flute', 'G4:3 A4 G4:2 E4:2'], ['Un motif de 5', 'harpe', 'C4 G4 E4 G4 A4']].map(([name, instrument, text]) => ({ name, instrument, notes: tune(text), vel: 0.5 }));
const TINTIN = song(0.75, [part('violon', tune('A4 B4 A4:2 | C5 B4 A4:2 | D5 C5 B4 A4 | E5 D5 C5 B4 | A4:4'), 'la voix qui marche', 0.45), part('celesta', tune('E4 E4 E4:2 | A4 E4 E4:2 | A4 A4 E4 E4 | C5 A4 A4 E4 | E4:4'), 'la voix qui tinte : La, Do, Mi', 0.5)], { drone: [{ midis: [45], vel: 0.3 }], bar: 4 });

const minimal = {
  id: 'minimal', quarter: 'chemins', name: 'La musique minimaliste', room: 'Le grenier des boucles', color: '#4aa9a0',
  intro: 'Il n’y a presque rien, dans ce grenier. Quatre notes, une boucle. Mais reste un peu… Tu verras, ça bouge !',
  savoirs: [
    {
      id: 'idee', title: 'Faire beaucoup avec très peu',
      text: ['Dans les années 1960, aux États-Unis, de jeunes compositeurs en ont assez des musiques compliquées. *La Monte Young*, *Terry Riley*, *Steve Reich* et *Philip Glass* choisissent très peu de notes. Le premier les tient très longtemps ; les trois autres les répètent sur une pulsation régulière.', 'C’est la *musique minimaliste*, ou répétitive. On n’y raconte pas d’histoire avec un début et une fin : on regarde un objet sonore tourner lentement à la lumière.'],
      demos: [demo('Une boucle qui tourne', song(0.18, [part('balafon', loop(tune('E4 B4 G4 B4 D5 B4 G4 B4'), 64), 'la boucle', 0.6), part('piano', tune('-:16 E3:16 G3:16 C3:16'), 'la basse, qui change seulement de temps en temps', 0.55)], { bar: 16 }))],
      more: 'Le mot « minimalisme » vient de la peinture et de la sculpture, où des artistes utilisaient eux aussi des formes toutes simples. Ces compositeurs écoutaient beaucoup de musiques d’ailleurs : l’Inde pour La Monte Young, Terry Riley et Philip Glass, les percussions du Ghana et le gamelan de Bali pour Steve Reich.',
      words: [['musique minimaliste', 'une musique faite de peu de notes, beaucoup répétées, qui change petit à petit'], ['boucle', 'un court passage répété sans arrêt']],
      qs: [
        Q('Que trouve-t-on dans la musique minimaliste ?', 'Peu de notes, beaucoup de répétitions', ['Beaucoup de notes, aucune répétition', 'Seulement du silence'], 'Un petit motif tourne, et change tout doucement.'),
        Q('Où et quand est-elle née ?', 'Aux États-Unis, dans les années 1960', ['En Autriche, au temps de Mozart', 'En Grèce, dans l’Antiquité'], 'Avec La Monte Young, Terry Riley, Steve Reich et Philip Glass.'),
        Q('Lequel est un compositeur minimaliste ?', 'Steve Reich', ['Frédéric Chopin', 'Antonio Vivaldi'], 'Il a composé Piano Phase et Clapping Music.'),
      ],
    },
    {
      id: 'additif', title: 'Une note de plus à chaque tour',
      text: ['Prends une note. Répète-la. Ajoutes-en une : tu en as deux. Répète. Encore une : trois… Le motif *grandit* sous tes oreilles, puis il peut rétrécir de la même façon. C’est le *processus additif*.', 'La pulsation, elle, ne bouge pas. Du coup, l’appui se déplace tout le temps, et on ne s’ennuie jamais. *Philip Glass* a bâti des pièces entières ainsi.'],
      demos: [demo('Un, deux, trois, quatre, cinq… et retour', additive)],
      toy: { type: 'grille', text: 'Fais-le toi-même : pose une seule note, laisse tourner, puis ajoutes-en une à chaque tour.', instrument: 'balafon', midis: [64, 67, 69, 71, 74, 76], start: [0, null, null, null, null, null, null, null], pulse: 0.2 },
      more: 'Dans Music in Fifths ou 1 + 1, Philip Glass écrit presque une addition. Il a découvert cette façon de penser en travaillant avec le joueur de sitar Ravi Shankar : dans la musique indienne, on construit les rythmes en ajoutant de petits groupes de deux et de trois, au lieu de découper une mesure.',
      words: [['processus additif', 'allonger un motif en ajoutant une note à chaque tour']],
      qs: [
        inOrder('Range les étapes d’un processus additif.', ['Mi', 'Mi Sol', 'Mi Sol La', 'Mi Sol La Si'], 'Une note de plus à chaque tour.'),
        Q('Un motif grandit : 1 note, puis 2, puis 3, puis 4. Combien de notes a-t-on jouées en tout ?', '10', ['4', '8', '12'], '1 + 2 + 3 + 4 font 10.', { keep: true }),
        Q('Que fait ce motif ?', 'Il grandit, une note à la fois', ['Il reste toujours pareil', 'Il ralentit'], 'La pulsation ne change pas : c’est le motif qui s’allonge.', { hear: song(0.2, [part('balafon', join(...[1, 2, 3, 4, 5].map((n) => loop(Object.assign(CELL.slice(0, n), { beats: n }), n * 2))), 'le motif', 0.75)]) }),
      ],
    },
    {
      id: 'dephasage', title: 'Se décaler, tout doucement',
      text: ['Deux personnes jouent exactement le même motif, ensemble. Puis l’une prend *un tout petit peu d’avance*. Les deux motifs se décalent, et de nouvelles mélodies apparaissent, que personne n’a écrites ! C’est le *déphasage*.', '*Steve Reich* l’a découvert par hasard en 1965, avec deux magnétophones qui ne tournaient pas tout à fait à la même vitesse. En 1972, il a écrit Clapping Music : rien que deux personnes qui tapent dans leurs mains.'],
      demos: [demo('Ensemble, puis décalés d’un cran, puis de deux', phase([0, 1, 2]))],
      toy: { type: 'couches', text: 'Deux motifs jumeaux, mais le deuxième a un petit silence en plus : il prend du retard à chaque tour. Allume les deux et patiente.', pulse: 0.17, steps: 8, start: [0], loops: [{ name: 'Le motif', instrument: 'balafon', notes: tune('E4 B4 D5 E4 G4 D5 B4 G4'), vel: 0.6 }, { name: 'Son jumeau en retard', instrument: 'celesta', notes: tune('E4 B4 D5 E4 G4 D5 B4 G4 -'), vel: 0.5 }, { name: 'La pulsation', instrument: 'tambour', notes: tune('C2 - C4 -'), vel: 0.4 }] },
      more: 'Dans It’s Gonna Rain (1965), le motif est une voix enregistrée. Dans Piano Phase (1967), deux pianistes jouent douze notes en boucle, et l’un accélère à peine jusqu’à avoir une note d’avance. Dans Clapping Music, pas d’accélération : la deuxième personne saute d’un cran d’un coup, douze fois, jusqu’à retrouver la première.',
      words: [['déphasage', 'deux motifs identiques qui se décalent peu à peu']],
      qs: [
        Q('Dans le déphasage, les deux musiciens jouent…', 'le même motif, de plus en plus décalé', ['deux motifs qui n’ont rien à voir', 'chacun son tour'], 'Et de nouveaux dessins apparaissent entre les deux.'),
        Q('De quel instrument a-t-on besoin pour Clapping Music ?', 'D’aucun : seulement des mains', ['D’un orchestre', 'De deux pianos'], 'Steve Reich voulait une musique qu’on peut jouer sans rien emporter.'),
        Q('Un motif a 12 temps. Son jumeau se décale d’un temps à chaque tour. Après combien de décalages se retrouvent-ils pour la première fois ?', '12', ['2', '6', '24'], 'Douze crans de décalage, et on a fait le tour complet.', { keep: true }),
        () => { const same = Math.random() < 0.5; return Q('Les deux personnes jouent-elles ensemble, ou décalées ?', same ? 'Ensemble' : 'Décalées', [same ? 'Décalées' : 'Ensemble'], same ? 'Tous leurs coups tombent au même moment.' : 'Les coups se répondent et se remplissent.', { hear: phase([same ? 0 : 2]) }); },
      ],
    },
    {
      id: 'en-do', title: 'Un orchestre où chacun choisit',
      text: ['En 1964, *Terry Riley* écrit In C, « En Do ». La partition tient sur une page : *53 petits motifs*. Chaque musicien les joue dans l’ordre, mais répète chacun *aussi longtemps qu’il veut* avant de passer au suivant.', 'Résultat : les musiciens sont rarement tous au même endroit, et pourtant tout va ensemble. Le secret ? S’écouter, et ne pas trop s’éloigner du groupe. Chaque concert est différent.'],
      demos: [demo('Cinq motifs qui se mélangent', song(0.2, PATCH.map((l, i) => part(l.instrument, late(loop(l.notes, 72 - i * 8), i * 8), l.name.toLowerCase(), 0.42)), { bar: 8 }))],
      toy: { type: 'couches', text: 'À toi d’être le chef : fais tourner, et allume les motifs l’un après l’autre.', pulse: 0.2, steps: 8, start: [0], loops: PATCH },
      more: 'Une pulsation régulière, un Do aigu répété au piano, aide tout le monde à rester ensemble. La partition ne dit ni le nombre de musiciens, ni les instruments : on l’a jouée avec des orchestres, des guitares électriques, et même des musiciens du Mali. Une version dure souvent entre trois quarts d’heure et une heure et demie.',
      words: [['musique ouverte', 'une musique où les interprètes choisissent une partie de ce qui se passe']],
      qs: [
        Q('Dans In C, qui décide du nombre de répétitions ?', 'Chaque musicien', ['Le public', 'Le compositeur'], 'Mais il écoute les autres, pour ne pas trop s’éloigner.'),
        Q('Combien de motifs y a-t-il dans In C ?', '53', ['4', '12', '88'], 'Et tout tient sur une seule page.', { keep: true }),
        Q('Qui a composé In C, en 1964 ?', 'Terry Riley', ['Claude Debussy', 'Miles Davis'], '« In C » veut dire « En Do ».'),
        Q('Un motif de 3 temps et un motif de 4 temps tournent ensemble. Au bout de combien de temps recommencent-ils en même temps ?', '12', ['4', '7', '34'], 'Le plus petit nombre commun aux deux tables : douze.', { keep: true }),
      ],
    },
    {
      id: 'cousins', title: 'Les cousins : Satie, Pärt et les autres',
      text: ['Bien avant, en France, *Erik Satie* avait déjà ces idées. Vers 1893, il écrit Vexations : une petite page, et l’idée de la répéter *840 fois* ! En 1963, à New York, des pianistes se sont relayés pendant plus de dix-huit heures pour le faire.', 'En Estonie, *Arvo Pärt* a inventé en 1976 un style très pur : une voix marche pas à pas, l’autre ne joue que les notes d’un accord, comme des clochettes. Il l’appelle *tintinnabuli*, « petites cloches » en latin.'],
      demos: [demo('Une voix qui marche, une voix qui tinte', TINTIN)],
      more: 'La répétition n’est pas une invention des années 1960 : les percussions d’Afrique de l’Ouest, le gamelan de Java et de Bali ou les danses de village tournent en boucle depuis des siècles. Aujourd’hui, on retrouve l’idée dans la techno, dans les musiques de films et dans les jeux vidéo.',
      words: [['tintinnabuli', 'le style d’Arvo Pärt : une voix marche, l’autre tinte sur un accord'], ['gamelan', 'un orchestre d’Indonésie fait surtout de gongs et de lames de métal']],
      qs: [
        Q('Combien de fois faut-il répéter Vexations, de Satie ?', '840 fois', ['8 fois', '40 fois', '10 000 fois'], 'Il faut plus de dix-huit heures : des pianistes se relaient pour y arriver.', { keep: true }),
        Q('Dans le style tintinnabuli, une voix marche pas à pas. Et l’autre ?', 'Elle joue seulement les notes d’un accord', ['Elle tape un rythme de danse avec les mains', 'Elle répète la même mélodie, plus tard'], 'Comme de petites cloches autour de la mélodie.', { hear: TINTIN }),
        Q('Les musiques en boucle…', 'existent depuis très longtemps, dans beaucoup de pays', ['ont été inventées en même temps que les ordinateurs', 'n’existent qu’aux États-Unis, depuis les années 1960'], 'Les tambours d’Afrique de l’Ouest et le gamelan tournaient bien avant 1960.'),
      ],
    },
  ],
  links: [['#/adventure/squelettes', 'Aventure : l’ostinato des squelettes'], ['#/adventure/afrique', 'Aventure : les boucles qui se croisent'], ['#/piece/satie-gymnopedie-1', 'Écouter une Gymnopédie de Satie']],
  visit: { say: 'La musique minimaliste, c’est très peu de notes, qui tournent et changent tout doucement.', ask: 'Écoutez les deux paires de mains : qu’est-ce qui se passe ?', reply: 'Elles jouent le même rythme, mais l’une se décale à chaque fois !', hear: ['dephasage', 0] },
};

const CHANT = song(0.5, [part('sentierChoeur', deg('dorien', 50, '1 2 1 0 | 1:2 3 4 | 5:2 4 3 | 4 3 2:2 | 1 2 1:4'), 'les moines, tous ensemble', 0.75)]);
const ORGANUM = song(0.42, [part('sentierVoix', deg('dorien', 62, '1 3 2 4 3 5 4 3 | 5 7 5 4 5 3 4 2 | 1:4'), 'une voix qui danse', 0.6)], { drone: [{ midis: [50], vel: 0.5, name: 'le chant, très étiré' }] });
const BAROQUE = song(0.24, [part('clavecin', shift(tune('D5 A4 F4 A4 D5 E5 F5 D5 | C#5 A4 E4 A4 C#5 D5 E5 C#5 | D5 Bb4 G4 Bb4 D5 E5 F5 D5 | E5 C#5 A4 C#5 E5 F5 G5 E5 | F5:2 E5 D5 C#5 D5 E5 C#5 | D5:4'), 2), 'la main droite', 0.6), part('contrebasse', shift(tune('D3:2 F3:2 A3:2 D3:2 | A2:2 C#3:2 E3:2 A2:2 | G2:2 Bb2:2 D3:2 G2:2 | A2:2 C#3:2 E3:2 A2:2 | D3:2 G2:2 A2:2 A2:2 | D2:4'), 2), 'la basse, toujours en marche', 0.65)], { bar: 8 });
const CLASSIC = song(0.36, [part('piano', tune('C5:2 E5 G5 | B4:1.5 C5:0.25 D5:0.25 C5:2 | A5:2 G5 C6 | G5 F5 E5:2'), 'le début d’une sonate de Mozart', 0.65), harmony('C G:2 C:2 F:2 C:2 G:2 C:2', { style: 'alberti', vel: 0.32 })], { bar: 4 });
const ROMANTIC = song(0.52, [part('piano', fade(tune('E5:1.5 D#5:0.5 E5 G5 | B5:2 A5 F#5 | E5:1.5 F#5:0.5 G5 C6 | B5:4'), 0.55, 0.95), 'une mélodie qui soupire', 0.65), harmony('Em B7 C B7', { style: 'arpege', vel: 0.32, center: 57 })].flat().map((p) => ({ ...p, notes: bend(p.notes, 1.15, 1) })));
const IMPRESSION = song(0.42, [part('piano', deg('tons', 72, '1 3 2:2 | 4 3 5:2 | 4 2 3 1 | 2:4'), 'des couleurs', 0.5), part('harpe', stretch(loop(deg('tons', 60, '1 3 5 3 6 5'), 32), 0.5), 'de l’eau', 0.4)]);
const AGES = [['Chant du Moyen Âge', CHANT, 'Une seule mélodie, chantée tous ensemble, sans accords.'], ['Musique baroque', BAROQUE, 'Un clavecin, et une basse qui ne s’arrête jamais de marcher.'], ['Musique classique', CLASSIC, 'Une mélodie claire et carrée, sur une basse d’Alberti.'], ['Musique romantique', ROMANTIC, 'De grands élans, du mineur, un tempo souple comme un soupir.']];

const histoire = {
  id: 'histoire', quarter: 'chemins', name: 'La musique dans le temps', room: 'La machine à remonter le temps', color: '#b9803f',
  intro: 'Accroche-toi à ma coquille ! On remonte quarante mille ans, et on redescend par l’escalier.',
  savoirs: [
    {
      id: 'origines', title: 'Des flûtes en os et des chansons gravées',
      text: ['Les plus vieux instruments que l’on a retrouvés sont des *flûtes* creusées dans des os d’oiseaux et dans de l’ivoire de mammouth. Elles viennent de grottes d’Allemagne et ont environ *40 000 ans* !', 'Bien plus tard, les Égyptiens, les Mésopotamiens et les Grecs jouent de la harpe, de la lyre, de la flûte. Sur une petite colonne de pierre, vers le IIe siècle, quelqu’un a gravé une chanson entière avec sa mélodie : l’*épitaphe de Seikilos*.'],
      fig: () => timelineFig([0, 1]),
      demos: [demo('L’épitaphe de Seikilos', song(0.3, [part('cithare', tune('A4 E5:2 E5:3 | C#5 D5 E5 D5:3 | C#5:2 D5 E5 D5 C#5 | B4 A4:2 B4 G4:2 | A4 C#5 E5 D5 C#5 D5 | C#5 A4:2 B4 G4:2 | A4 C#5 B4 D5 E5 C#5 | A4 A4:2 A4 F#4 E4'), 'la mélodie gravée dans la pierre', 0.85)]))],
      more: 'L’épitaphe de Seikilos est la plus ancienne chanson complète que l’on sache encore jouer. Elle dit à peu près : « Tant que tu vis, brille ». Il existe des musiques notées plus vieilles encore, comme un hymne hourrite de Syrie, d’environ 1400 avant notre ère, mais les savants ne sont pas d’accord sur la façon de le lire. Et avant les flûtes, on chantait et on tapait sûrement déjà : ces sons-là n’ont pas laissé de traces.',
      words: [['épitaphe', 'un texte gravé en souvenir d’une personne'], ['lyre', 'un petit instrument à cordes pincées de l’Antiquité']],
      qs: [
        Q('Quel âge ont les plus vieilles flûtes retrouvées ?', '40 000 ans environ', ['400 ans environ', '4 000 ans environ'], 'Elles sont en os d’oiseau et en ivoire de mammouth.', { keep: true }),
        Q('Sur quoi a-t-on retrouvé la chanson de Seikilos ?', 'Sur une petite colonne de pierre', ['Sur un disque', 'Dans un livre imprimé'], 'Les paroles et la mélodie y sont gravées, vers le IIe siècle.'),
        Q('Pourquoi connaît-on mal la musique de la Préhistoire ?', 'Les sons ne laissent pas de traces', ['Personne ne chantait', 'Les partitions sont perdues'], 'On retrouve des instruments, mais pas ce qu’on jouait avec.'),
      ],
    },
    {
      id: 'moyen-age', title: 'Le Moyen Âge : on commence à écrire',
      text: ['Dans les monastères, on chante à l’*unisson*. Pour ne pas oublier, les moines dessinent de petits signes au-dessus des paroles, puis des lignes : la *portée* est en train de naître.', 'Au XIIe siècle, l’abbesse *Hildegarde de Bingen* compose des chants qui s’envolent très haut. Les *troubadours* et les trobairitz chantent l’amour en langue d’oc. Et à Notre-Dame de Paris, *Pérotin* ose superposer trois, puis quatre voix : c’est la *polyphonie*.'],
      fig: () => timelineFig([2]),
      demos: [demo('Tous à l’unisson', CHANT), demo('Une deuxième voix danse au-dessus', ORGANUM)],
      more: 'À Notre-Dame, on étirait tellement le chant d’origine qu’il devenait un bourdon : une seule syllabe pouvait durer une minute entière. La voix qui « tient » ce chant s’appelait la teneur, et c’est de là que vient le mot ténor ! Les trobairitz étaient les femmes troubadours ; l’une d’elles, la comtesse de Die, nous a laissé une chanson avec sa mélodie.',
      words: [['neumes', 'les premiers signes dessinés au-dessus des paroles pour noter une mélodie'], ['troubadour', 'un poète et musicien du Moyen Âge, en langue d’oc ; une femme troubadour est une trobairitz']],
      qs: [
        Q('Qui était Hildegarde de Bingen ?', 'Une abbesse qui composait, au XIIe siècle', ['Une pianiste célèbre, au XIXe siècle', 'Une reine d’Égypte qui jouait de la harpe'], 'Elle écrivait aussi sur les plantes et la médecine.'),
        Q('La polyphonie, c’est…', 'plusieurs mélodies différentes en même temps', ['une seule mélodie, chantée tous ensemble', 'une mélodie jouée deux fois de suite'], '« Poly » veut dire plusieurs, « phonie » voix ou son.'),
        Q('Qu’a-t-on inventé au Moyen Âge pour ne plus oublier les mélodies ?', 'L’écriture sur des lignes', ['Le disque', 'Le piano'], 'D’abord de petits signes, puis des lignes : la portée.'),
      ],
    },
    {
      id: 'baroque', title: 'Renaissance et baroque : le grand théâtre',
      text: ['À la *Renaissance*, on se met à *imprimer* la musique : elle voyage enfin. On chante à quatre, cinq ou six voix, à l’église comme à la maison.', 'Puis vient l’époque *baroque*, vers 1600. On invente l’*opéra* : L’Orfeo de *Monteverdi*, en 1607, est le plus ancien que l’on joue encore souvent. *Vivaldi*, *Bach*, *Haendel* et *Élisabeth Jacquet de La Guerre* aiment les contrastes, les ornements, et une basse qui marche sans cesse : la *basse continue*.'],
      fig: () => timelineFig([3, 4]),
      demos: [demo('À la façon baroque', BAROQUE)],
      more: 'La basse continue est jouée par un violoncelle et un clavecin ; le claveciniste invente les accords à partir de quelques chiffres écrits sous les notes, un peu comme un jazzman lit une grille. Vers 1700, à Florence, Bartolomeo Cristofori construit un clavier qui sait jouer doux et fort : le premier piano. Il faudra encore des dizaines d’années pour qu’il remplace le clavecin.',
      words: [['opéra', 'une histoire jouée au théâtre et chantée du début à la fin'], ['basse continue', 'à l’époque baroque, une basse sans arrêt sur laquelle on improvise les accords'], ['clavecin', 'un clavier dont les cordes sont pincées']],
      qs: [
        Q('Quel opéra de 1607 joue-t-on encore souvent ?', 'L’Orfeo, de Monteverdi', ['Carmen, de Bizet', 'La Flûte enchantée, de Mozart'], 'L’histoire d’Orphée, le musicien qui charme les Enfers.'),
        Q('Quel clavier sait jouer doux et fort ?', 'Le piano', ['Le clavecin', 'Aucun des deux'], 'Le clavecin pince ses cordes : appuyer plus fort n’y change presque rien.'),
        Q('Quelle invention a fait voyager la musique, à la Renaissance ?', 'L’imprimerie', ['La radio', 'Le téléphone'], 'Les partitions pouvaient être copiées par centaines.'),
      ],
    },
    {
      id: 'classique', title: 'Classique et romantique : raconter ses émotions',
      text: ['Vers 1750, on veut de la clarté : de belles phrases bien équilibrées. *Haydn*, *Mozart* et le jeune *Beethoven* écrivent des symphonies et des sonates : c’est l’époque *classique*, surtout à Vienne.', 'Au XIXe siècle, les *romantiques* veulent dire tout ce qu’ils ressentent : la nuit, l’amour, la tempête. *Chopin* fait rêver le piano, *Clara Schumann* triomphe dans toute l’Europe, et l’orchestre devient immense.'],
      fig: () => timelineFig([5, 6]),
      demos: [demo('Le début d’une sonate de Mozart', CLASSIC), demo('À la façon romantique', ROMANTIC)],
      more: 'On dit « musique classique » pour toute cette histoire, mais les historiens gardent le mot pour une époque courte, de 1750 à 1820 environ. Mozart avait une sœur aînée, Maria Anna, elle aussi prodige du clavecin ; quand elle a grandi, on ne l’a plus emmenée en tournée. Beaucoup de compositrices ont été découvertes tard, parce qu’on les décourageait de publier : Fanny Mendelssohn a attendu ses quarante ans.',
      words: [['symphonie', 'une grande œuvre pour orchestre, souvent en quatre mouvements'], ['sonate', 'une œuvre pour un ou deux instruments, en plusieurs mouvements'], ['romantique', 'au XIXe siècle, un art qui veut exprimer les sentiments']],
      qs: [
        ...[0, 1].map(() => () => { const a = any(AGES); return Q('À quelle époque cette musique te fait-elle voyager ?', a[0], AGES.map((x) => x[0]).filter((x) => x !== a[0]), a[2], { hear: a[1] }); }),
        Q('Dans quelle ville ont travaillé Haydn, Mozart et Beethoven ?', 'Vienne', ['Paris', 'Venise'], 'En Autriche : la capitale de la musique à l’époque classique.'),
        inOrder('Range ces musiciens, du plus ancien au plus récent.', ['Hildegarde de Bingen', 'Monteverdi', 'Mozart', 'Chopin'], 'XIIe, début du XVIIe, XVIIIe, puis XIXe siècle.'),
      ],
    },
    {
      id: 'aujourdhui', title: 'De Debussy à ta chanson préférée',
      text: ['Vers 1900, tout s’ouvre. *Debussy* peint avec des couleurs. *Stravinsky* fait scandale en 1913 avec les rythmes du Sacre du printemps. Aux États-Unis naissent le *blues* et le *jazz*.', 'Et une machine change le monde : en 1877, le *phonographe* d’Edison enregistre les sons. Pour la première fois, on peut écouter une musique sans musicien devant soi ! Suivent la radio, le rock, le reggae, le synthétiseur, le *hip-hop*, la techno… et ce que tu écoutes ce soir.'],
      fig: () => timelineFig([7]),
      demos: [demo('À la façon de Debussy', IMPRESSION), demo('Un rythme découpé, façon hip-hop', song(0.15, [drum('grandTambour', 'X--x--X---X-----', 'la grosse caisse', { times: 4, vel: 0.8 }), drum('caisseClaire', '----X-------X---', 'la caisse claire', { times: 4, vel: 0.7 }), drum('charleston', 'x-x-x-x-x-x-xxx-', 'le charleston', { times: 4, vel: 0.5 }), part('contrebasse', loop(tune('D2:3 D2 -:2 F2:2 -:2 G2:2 A2:2 C3:2'), 64), 'la basse', 0.75)], { bar: 16 }))],
      more: 'Le hip-hop naît dans le Bronx, à New York, dans les années 1970 : des DJ font tourner en boucle le meilleur moment d’un disque. De là vient le sampling, l’art de faire du neuf avec des sons enregistrés. Bien avant, Schoenberg avait cherché une musique sans maison, où les douze notes sont à égalité, et Pierre Schaeffer, à Paris, une musique faite avec des bruits de trains.',
      words: [['phonographe', 'la première machine capable d’enregistrer un son et de le rejouer, en 1877'], ['sampling', 'réutiliser un morceau de son enregistré pour faire une nouvelle musique']],
      qs: [
        Q('Qu’a changé le phonographe, en 1877 ?', 'On peut écouter une musique sans musicien devant soi', ['On peut enfin chanter à plusieurs voix en même temps', 'On peut écrire la musique sur des lignes'], 'Avant lui, pour entendre de la musique, il fallait des musiciens.'),
        inOrder('Range ces inventions, de la plus ancienne à la plus récente.', ['La flûte en os', 'La portée', 'Le piano', 'Le phonographe', 'Le synthétiseur'], 'Environ 40 000 ans, mille ans, 1700, 1877, puis le XXe siècle.'),
        Q('Quelle œuvre de Stravinsky a fait scandale en 1913 ?', 'Le Sacre du printemps', ['Les Quatre Saisons', 'Clair de lune'], 'Dans la salle, à Paris, certains criaient, d’autres applaudissaient.'),
        Q('Le sampling, c’est…', 'faire du neuf avec des sons déjà enregistrés', ['recopier une partition à la main, sans faute', 'jouer dans la rue, sans aucun micro'], 'L’idée vient des DJ du Bronx, qui faisaient tourner en boucle le meilleur moment d’un disque.'),
      ],
    },
    {
      id: 'ailleurs', title: 'Pendant ce temps, ailleurs…',
      text: ['Cette frise est celle de l’Europe. Le reste du monde a les siennes ! Au Japon, la musique de la cour impériale, le *gagaku*, se joue depuis plus de *mille ans*. En Chine, on joue du *guqin* depuis bien plus longtemps encore.', 'En Afrique de l’Ouest, les *griots* gardent l’histoire des familles et des royaumes dans leurs chants, de parent en enfant. En Inde, le savoir passe du maître à l’élève, *sans partition*. Écrire n’est pas la seule façon de se souvenir.'],
      demos: [demo('Une pentatonique au koto', song(0.42, [part('koto', deg('pentaMineur', 62, '1:2 3 4 | 6:2 5 4 | 5 4 3 2 | 1:4'), 'le koto', 0.8)])), demo('Une boucle à la kora', song(0.2, [part('kora', loop(tune('D4 A4 F4 D5 A4 F4 G4 E4 C5 G4 E4 C4'), 48), 'la kora', 0.8)]))],
      more: 'Le gagaku mélange des musiques venues de Chine, de Corée et d’ailleurs avec des chants japonais ; c’est l’une des plus anciennes musiques d’orchestre encore jouées. L’UNESCO protège beaucoup de ces traditions : le gagaku, le guqin, le chant diphonique, les tambours du Burundi, le gamelan… et aussi les sonneurs de trompe de chasse ou le fest-noz breton.',
      words: [['gagaku', 'la musique de la cour impériale du Japon, jouée depuis plus de mille ans'], ['guqin', 'une cithare chinoise à sept cordes, l’instrument des lettrés'], ['griot', 'en Afrique de l’Ouest, un musicien qui garde la mémoire des familles et des royaumes']],
      qs: [
        Q('Le gagaku, c’est…', 'la musique de la cour impériale du Japon', ['un grand tambour d’Afrique de l’Ouest', 'une danse rapide du sud de l’Italie'], 'On le joue depuis plus de mille ans.'),
        Q('Que font les griots ?', 'Ils gardent la mémoire et l’histoire dans leurs chants', ['Ils construisent les instruments de tout le village', 'Ils écrivent les partitions pour les orchestres'], 'Le métier se transmet souvent de parent en enfant.'),
        Q('En Inde, comment apprend-on traditionnellement la musique ?', 'En écoutant et en imitant son maître', ['En lisant une partition', 'En regardant un chef d’orchestre'], 'Le savoir passe de bouche à oreille, pendant des années.'),
      ],
    },
  ],
  links: [['#/library', 'Écouter les grands morceaux de piano'], ['#/adventure/grece', 'Aventure : La Grèce des mythes'], ['#/adventure/japon', 'Aventure : Le Japon']],
  visit: { say: 'Les plus vieilles flûtes qu’on a retrouvées ont quarante mille ans !', ask: 'Cette chanson a été gravée dans la pierre. Quel âge a-t-elle, à votre avis ?', reply: 'Plus de 1800 ans ! C’est l’épitaphe de Seikilos.', hear: ['origines', 0] },
};

export default [drone, minimal, histoire];
export { additive, AGES, phase, TINTIN };
