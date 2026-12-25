// Extraits du sommet : les mêmes idées que dans les étages, avec d'autres notes, pour qu'on ne les reconnaisse pas par cœur.
import { deg, drum, join, loop, part, song, tune } from './write.js';

/** Une danse à sept petits temps : court, court, long. */
export const SEVEN = song(0.19, [part('violon', deg('dorien', 64, '5 6 5 4 5:3 | 3 4 5 4 3:2 2 | 3 2 1 2 3 4 5 | 4 3 2 0 1:3'), 'la danse', 0.55), drum('djembe', 'X-x-x--', 'les pas', { times: 4, vel: 0.7 })], { bar: 7 });
/** Une mesure à cinq temps. */
export const FIVE = song(0.3, [part('clavecin', deg('mineur', 69, '1 3 5 4:2 | 3 2 1 2:2 | 3 5 7 5:2 | 4 2 1:3'), 'la mélodie', 0.6), drum('tambour', 'X--x-', 'trois, puis deux', { times: 4, vel: 0.55 })], { bar: 5 });
const CELL = tune('D5 F5 A5 G5 C6');
/** Un motif qui gagne une note à chaque tour. */
export const CELL_ADD = song(0.18, [part('mbira', join(...[1, 2, 3, 4, 5].map((n) => loop(Object.assign(CELL.slice(0, n), { beats: n }), n * 3))), 'le motif', 0.8)]);
