// La tour du savoir : une encyclopédie de la théorie musicale, étage par étage. Tout se lit dès le départ ;
// ce sont les épreuves qui font grandir la tour. Le contenu est dans floors/, les règles dans state.js.
//
// Un étage : { id, quarter, name, short, room, color, intro, savoirs, links: [[adresse, texte]], visit }
//   visit : ce que l'enfant dit, fait écouter et demande quand il fait visiter sa tour { say, ask, reply, hear: [savoir, démo] }
// Un savoir : { id, title, text: [paragraphes, *mot important*], fig?, demos: [{ label, score }], toy?, more, words: [[mot, sens]], qs }
//   qs : au moins trois questions (ou fonctions qui en inventent) — voir write.js (Q, inOrder, byHand, fillBar) et questions.js.
import fondations from './floors/fondations.js';
import pierres from './floors/pierres.js';
import ateliers from './floors/ateliers.js';
import chemins from './floors/chemins.js';
import terrasses from './floors/terrasses.js';

export const QUARTERS = [
  { id: 'fondations', name: 'Les fondations', sub: 'Le son et le temps', color: '#5b9bd5' },
  { id: 'pierres', name: 'Les pierres', sub: 'Les notes entre elles', color: '#8a6fe0' },
  { id: 'ateliers', name: 'Les ateliers', sub: 'Fabriquer de la musique', color: '#e0679a' },
  { id: 'chemins', name: 'Les chemins', sub: 'D’autres façons de voyager', color: '#b9803f' },
  { id: 'terrasses', name: 'Les terrasses', sub: 'Ce que la musique nous fait', color: '#3fa58a' },
];

const SHORT = { son: 'Le son', mesures: 'Les mesures', rythmes: 'Les rythmes', intervalles: 'Les intervalles', accords: 'Les accords', suites: 'Suites d’accords', modes: 'Les modes', figures: 'Figures de style', composer: 'Composer', drone: 'Le bourdon', minimal: 'Minimalisme', histoire: 'L’histoire', emotions: 'Les émotions', meditation: 'La méditation', transe: 'La transe', ensemble: 'Ensemble' };
export const FLOORS = [...fondations, ...pierres, ...ateliers, ...chemins, ...terrasses].map((f) => ({ ...f, short: SHORT[f.id] }));
export const FLOOR_BY_ID = Object.fromEntries(FLOORS.map((f) => [f.id, f]));
export const WINDOW_COUNT = FLOORS.reduce((n, f) => n + f.savoirs.length, 0);

/** Tous les mots de la tour, rangés par ordre alphabétique : { word, sense, floor, savoir }. */
export const GLOSSARY = FLOORS
  .flatMap((floor) => floor.savoirs.flatMap((savoir) => savoir.words.map(([word, sense]) => ({ word, sense, floor, savoir }))))
  .sort((a, b) => a.word.localeCompare(b.word, 'fr'));
