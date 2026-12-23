// Jeux de rythme : la liste des jeux, leurs rythmes et les étoiles gagnées. L'écran est dans screens/rhythm.js.
// Un jeu réutilise un type de défi des aventures (voir adventures/challenges.js) : mêmes gestes, même boucle.
import { ADVENTURES, isStepDone } from './adventures/index.js';
import { KIT_RHYTHMS } from './adventures/kit.js';

export const RHYTHM_LEVELS = ['Tranquille', 'En route', 'Costaud'];

const icon = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
const DRUM = '<path d="M7 17v15c0 4.4 7.6 8 17 8s17-3.6 17-8V17" fill="currentColor" opacity=".55"/><ellipse cx="24" cy="17" rx="17" ry="7.5" fill="currentColor"/><path d="M12 24l6 13M24 25v15M36 24l-6 13" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M10 4l11 11M38 4L27 15" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>';
export const DRUM_ICON = icon(DRUM);

// X : coup appuyé, x : coup léger, - : silence. Une case dure une croche.
const p = (name, hits) => ({ name, hits });

/** Jeux toujours ouverts. challenge : le défi à lancer, avec `draw` rythmes tirés au hasard dans la réserve du niveau. */
export const RHYTHM_GAMES = [
  {
    id: 'boucle', name: 'La boucle', color: '#ff7f6b', icon: DRUM_ICON,
    desc: 'On écoute, puis on joue avec le tambour, sans s’arrêter',
    challenge: {
      type: 'rhythm', instrument: 'mains', emoji: '👏', group: 2, bar: 8, draw: 4, pulse: [0.32, 0.27, 0.23],
      start: 'Écoute deux fois, puis tape. La musique ne s’arrête pas : tu peux entrer quand tu veux !',
      hint: 'Regarde la ligne sous les ronds : elle montre où tes coups sont tombés.',
      patterns: [
        [p('Au pas', 'X-x-X-x-'), p('Le petit cœur', 'Xx--Xx--'), p('L’éléphant', 'X---X---'), p('Le canard', 'X-x-X---'), p('La bascule', 'X---X-x-'), p('Le moulin', 'X-xxX---')],
        [p('Le galop', 'X-xxX-xx'), p('Le petit train', 'XxxxX-x-'), p('La balle', 'X-x-xxx-'), p('Le ricochet', 'Xxx-X-x-'), p('La grenouille', 'X-xxx-x-'), p('Le coup d’œil', 'X--xX---')],
        [p('Trois, trois, deux', 'X--x--x-'), p('La danse des îles', 'X-xx-xx-'), p('Le zigzag', 'X--xx-x-'), p('Sur la pointe', 'X-x--xx-'), p('Le chat qui saute', 'Xx-xx-x-'), p('La grande promenade', 'X--x--x---x-x---')],
      ],
    },
  },
  {
    id: 'deux', name: 'Don et ka', color: '#d64550', icon: icon('<circle cx="24" cy="24" r="19" fill="currentColor" opacity=".45"/><circle cx="24" cy="24" r="11.5" fill="currentColor"/>'),
    desc: 'Deux sons sur le même tambour : au milieu, ou sur le bord',
    challenge: {
      type: 'japonDonka', draw: 4, pulse: [0.33, 0.28, 0.24],
      start: 'Rouge : au milieu, « don ». Cercle : sur le bord, « ka ». Chante-les en même temps !',
      hint: 'Chante le rythme à voix haute, et laisse tes mains suivre.',
      patterns: [
        [p('don ka', 'D---K---'), p('don don ka', 'D-D-K---'), p('don ka don ka', 'D-K-D-K-'), p('don ka ka', 'D---K-K-'), p('don don ka ka', 'D-D-K-K-')],
        [p('doko don ka', 'DDD---K-'), p('don kara don', 'D-KKD---'), p('don ka doko ka', 'D-K-DDK-'), p('don don kara ka', 'D-D-KKK-')],
        [p('don kara doko ka', 'D-KKDDK-'), p('don, don ka', 'D--D--K-'), p('doko kara don ka', 'DDKKD-K-'), p('don ka, don ka don', 'D-KD-KD-'), p('don, ka doko ka', 'D--KDDK-')],
      ],
    },
  },
  {
    id: 'oreille', name: 'Les yeux fermés', color: '#5a9be6', icon: icon('<path d="M14 20a10.5 10.5 0 0 1 21 0c0 7-6 8.5-7.5 13.5C26 38.5 23 42 18.5 42 15 42 13 39.5 13 37" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M19.5 21a5 5 0 0 1 10 0c0 3.5-4 4.5-4 8.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>'),
    desc: 'Le rythme ne se voit pas : on l’attrape avec l’oreille',
    challenge: {
      type: 'rhythm', ear: true, instrument: 'mains', emoji: '👂', group: 2, bar: 8, draw: 4, pulse: [0.33, 0.29, 0.25],
      start: 'Cette fois, les ronds gardent leur secret. Écoute bien, et retrouve le rythme !',
      hint: 'Fredonne-le : « ta », « ta-ta »… et compte les silences dans ta tête.',
      playText: 'À toi ! Le tambour tourne : retrouve le rythme.',
      patterns: [
        [p('Mystère n° 1', 'X-x-X---'), p('Mystère n° 2', 'X---X-x-'), p('Mystère n° 3', 'X-x-X-x-'), p('Mystère n° 4', 'Xx--X---'), p('Mystère n° 5', 'X---X---')],
        [p('Mystère n° 1', 'X-xxX---'), p('Mystère n° 2', 'Xxx-X---'), p('Mystère n° 3', 'X---X-xx'), p('Mystère n° 4', 'X-x-xx--'), p('Mystère n° 5', 'X-xxX-x-')],
        [p('Mystère n° 1', 'X--xX---'), p('Mystère n° 2', 'X--x--x-'), p('Mystère n° 3', 'X-xx-x--'), p('Mystère n° 4', 'XxxxX-x-'), p('Mystère n° 5', 'X-x--xx-')],
      ],
    },
  },
  {
    id: 'cache', name: 'Le tambour se cache', color: '#8a78e8', icon: icon(`<g opacity=".38">${DRUM}</g><path d="M17 25c0-9 14-9 14 0 0 5-7 5-7 10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="42" r="2.6" fill="#fff"/>`),
    desc: 'La musique se tait… et toi, tu continues sans te perdre',
    challenge: {
      type: 'rhythm', instrument: 'mains', emoji: '🤫', group: 2, bar: 8, draw: 3, ghost: [1, 2, 3], pulse: [0.32, 0.3, 0.27],
      start: 'Tape avec le tambour. Quand il se cache, continue tout seul : sera-t-il au rendez-vous avec toi ?',
      hint: 'Compte dans ta tête, « 1, 2, 3, 4 », et bouge un peu le pied : ton corps garde le tempo.',
      patterns: [
        [p('Au pas', 'X-x-X-x-'), p('L’éléphant', 'X---X---'), p('Le canard', 'X-x-X---')],
        [p('Au pas', 'X-x-X-x-'), p('L’éléphant', 'X---X---'), p('La bascule', 'X---X-x-'), p('Le moulin', 'X-xxX---')],
        [p('L’éléphant', 'X---X---'), p('Le galop', 'X-xxX-xx'), p('Au pas', 'X-x-X-x-'), p('Trois, trois, deux', 'X--x--x-')],
      ],
    },
  },
];

const TRAVEL = ['rhythm', ...KIT_RHYTHMS];

/** Rythmes de voyage : le jeu de rythme de chaque aventure, à rejouer ici quand l'étape est réussie. */
export const TRAVEL_GAMES = ADVENTURES.flatMap((adv) => adv.steps.filter((s) => TRAVEL.includes(s.challenge.type)).map((step) => ({
  id: `${adv.id}-${step.id}`, name: step.name, color: adv.color, icon: adv.icon, desc: `${adv.title} · ${step.learn}`, challenge: step.challenge, adv, step,
})));

export const ALL_RHYTHM_GAMES = [...RHYTHM_GAMES, ...TRAVEL_GAMES];

export const isRhythmOpen = (profile, game) => !game.step || isStepDone(profile, game.adv, game.step);

const key = (game, level) => `${game.id}/${level}`;
export const rhythmStars = (profile, game, level) => profile.rhythm[key(game, level)]?.stars || 0;
/** Trois étoiles presque sans erreur, deux avec quelques essais, et toujours au moins une : on est allé au bout. */
export const starsFor = (errors) => (errors <= 1 ? 3 : errors <= 5 ? 2 : 1);

/**
 * Enregistre une partie finie. +3 ♪ quand on fait mieux que la fois d'avant.
 * @returns {{stars:number, before:number, better:boolean, bonus:number}}
 */
export function recordRhythm(profile, game, level, errors) {
  const r = profile.rhythm[key(game, level)] || (profile.rhythm[key(game, level)] = { stars: 0, runs: 0 });
  const before = r.stars;
  const stars = starsFor(errors);
  r.runs++;
  r.last = Date.now();
  r.stars = Math.max(before, stars);
  const better = stars > before;
  const bonus = better && before > 0 ? 3 : 0;
  profile.notes += bonus;
  return { stars, before, better, bonus };
}

/** Étoiles gagnées et étoiles possibles, sur les jeux ouverts. */
export function rhythmTotal(profile) {
  const open = ALL_RHYTHM_GAMES.filter((g) => isRhythmOpen(profile, g));
  return { won: open.reduce((n, g) => n + RHYTHM_LEVELS.reduce((k, _, l) => k + rhythmStars(profile, g, l), 0), 0), total: open.length * RHYTHM_LEVELS.length * 3 };
}
