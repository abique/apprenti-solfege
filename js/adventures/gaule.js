// Aventure « Le chaudron enchanté » : un village gaulois imaginaire et les légendes celtiques.
// Personnages, village et mélodies sont inventés pour l'appli. Chaque étape sépare ce qui est vrai (`truth`,
// d'après l'archéologie et l'histoire de la musique) de ce qui vient des légendes (`legend`).
import { tune, modeTune, hits, join, loop } from './score.js';

// ---------- Petits dessins ----------
const amanita = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0Q-8 -14 -4 -22H4Q8 -14 6 0Z" fill="#fff6e6" stroke="#d9c4a0" stroke-width="1.5"/><path d="M-9 -15Q0 -9 9 -15L7 -20H-7Z" fill="#fffdf6"/><path d="M-20 -20Q-18 -42 0 -42T20 -20Q0 -13 -20 -20Z" fill="#e2483d" stroke="#a82c26" stroke-width="1.6"/><g fill="#fff"><circle cx="-9" cy="-27" r="3.2"/><circle cx="3" cy="-34" r="3.6"/><circle cx="11" cy="-24" r="2.8"/><circle cx="-1" cy="-22" r="2.2"/></g></g>`;
const menhir = (x, y, s = 1, spiral = true) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18 2Q-22 -34 -12 -62Q-2 -76 9 -64Q21 -36 18 2Z" fill="#a9acb8" stroke="#7b7f90" stroke-width="2"/><path d="M-12 -4Q-15 -34 -7 -56" fill="none" stroke="#c9ccd6" stroke-width="4" stroke-linecap="round"/>${spiral ? '<path d="M2 -34a4 4 0 1 1 -4 4a8 8 0 1 1 8 8" fill="none" stroke="#6b6f82" stroke-width="2.4" stroke-linecap="round"/>' : ''}<path d="M-20 3Q0 -6 20 3Z" fill="#7fae6e"/></g>`;
const hut = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0V-24H30V0Z" fill="#ecd6ac" stroke="#b9945c" stroke-width="2"/><path d="M-20 0V-24M20 0V-24" stroke="#cfae78" stroke-width="2.5"/><path d="M-9 0V-14Q0 -24 9 -14V0Z" fill="#7a5636"/><path d="M-42 -20Q-20 -34 0 -68Q20 -34 42 -20Q0 -10 -42 -20Z" fill="#c99a52" stroke="#96692c" stroke-width="2" stroke-linejoin="round"/><path d="M-24 -24L-6 -52M-8 -20L0 -54M10 -20L4 -50M26 -24L10 -46" stroke="#a87a38" stroke-width="1.8" stroke-linecap="round"/></g>`;
const oak = (x, y, s = 1, c = '#6fa868') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0Q-3 -20 -5 -34H6Q4 -20 8 0Z" fill="#8a6242"/><g fill="${c}"><circle cx="-15" cy="-42" r="17"/><circle cx="14" cy="-42" r="18"/><circle cx="0" cy="-58" r="20"/></g><g fill="#fff" opacity=".18"><circle cx="-6" cy="-64" r="8"/><circle cx="-20" cy="-48" r="5"/></g></g>`;
const fir = (x, y, s = 1, c = '#4f8f6a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0V-14H4V0Z" fill="#7a5636"/><path d="M-24 -10L0 -48L24 -10ZM-19 -32L0 -66L19 -32Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></g>`;
const cauldron = (x, y, s = 1, brew = '#9d87ff') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 -2L-31 9M26 -2L31 9" stroke="#3f4152" stroke-width="6" stroke-linecap="round"/><path d="M-36 -36Q-46 0 0 2Q46 0 36 -36Z" fill="#565a70" stroke="#3f4152" stroke-width="2.5"/><ellipse cx="0" cy="-36" rx="39" ry="9" fill="#3f4152"/>${brew ? `<ellipse class="brew" cx="0" cy="-36" rx="32" ry="6" fill="${brew}"/>` : ''}<path d="M-20 -14a5 5 0 1 1 5 5M8 -16a5 5 0 1 1 5 5" fill="none" stroke="#8a8fa8" stroke-width="2.4" stroke-linecap="round"/>${brew ? `<g class="brew" fill="${brew}"><circle cx="-12" cy="-48" r="5" opacity=".85"/><circle cx="6" cy="-58" r="7" opacity=".65"/><circle cx="18" cy="-46" r="4" opacity=".8"/><circle cx="-4" cy="-74" r="4" opacity=".45"/></g>` : ''}</g>`;
const fire = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 2L20 -4M22 2L-20 -4" stroke="#7a5636" stroke-width="6" stroke-linecap="round"/><path d="M-14 -3Q-18 -20 -6 -30Q-6 -20 0 -16Q0 -34 10 -40Q8 -26 15 -18Q18 -8 13 -3Z" fill="#ff9a3d"/><path d="M-6 -3Q-8 -14 1 -20Q3 -12 7 -9Q8 -5 5 -3Z" fill="#ffe07a"/></g>`;
const lights = (pts, c = '#fff6b8') => pts.map(([x, y, r = 3]) => `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="${c}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const scene = (sky, far, near, props) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${sky}"/><path d="M0 130Q110 60 240 120T460 96T680 116V240H0Z" fill="${far}"/><path d="M0 178Q170 138 350 176T680 160V240H0Z" fill="${near}"/>${props}</svg>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const LYRE = '<path d="M-13 -20Q-19 4 -8 14H8Q19 4 13 -20" fill="none" stroke="#a5672c" stroke-width="5" stroke-linecap="round"/><path d="M-15 -17H15" stroke="#a5672c" stroke-width="4" stroke-linecap="round"/><path d="M-10 6Q0 0 10 6L8 16Q0 20 -8 16Z" fill="#d18e45" stroke="#a5672c" stroke-width="1.6"/><path d="M-7.5 -16V9M-5 -16V10M-2.5 -16V11M0 -16V11M2.5 -16V11M5 -16V10M7.5 -16V9" stroke="#e8b54a" stroke-width="1"/>';
const bodo = {
  name: 'Bodo', body: '#ffd95a',
  back: '<g fill="#eef8ff" stroke="#a9c9dc" stroke-width="2" opacity=".95"><ellipse cx="13" cy="56" rx="13" ry="21" transform="rotate(-48 13 56)"/><ellipse cx="107" cy="56" rx="13" ry="21" transform="rotate(48 107 56)"/></g><path d="M48 34Q44 12 33 10M72 34Q76 12 87 10" fill="none" stroke="#5b4636" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="10" r="4.5" fill="#5b4636"/><circle cx="87" cy="10" r="4.5" fill="#5b4636"/>',
  extra: '<path d="M31 47Q60 34 89 47M19 94Q60 110 101 94" fill="none" stroke="#5b4636" stroke-width="8" stroke-linecap="round" opacity=".9"/>',
};
const luta = {
  name: 'Luta', body: '#d8b18a', ears: 'bunny', inner: '#f6d7bd', belly: '#f7e6d3',
  extra: '<path d="M20 92Q60 114 100 92L103 100Q60 122 17 100Z" fill="#6aa58c" stroke="#437a64" stroke-width="1.6"/>',
  front: `<g transform="translate(94 92) rotate(10) scale(.95)">${LYRE}</g>`,
};
const sylvette = {
  name: 'Sylvette', body: '#cfeefa', belly: '#effaff',
  back: '<g fill="#e6f8ff" stroke="#86c3de" stroke-width="2" opacity=".92"><ellipse cx="12" cy="48" rx="15" ry="28" transform="rotate(-32 12 48)"/><ellipse cx="108" cy="48" rx="15" ry="28" transform="rotate(32 108 48)"/><ellipse cx="12" cy="86" rx="10" ry="17" transform="rotate(-70 12 86)"/><ellipse cx="108" cy="86" rx="10" ry="17" transform="rotate(70 108 86)"/></g>',
  front: '<path d="M30 40Q60 20 90 40" fill="none" stroke="#6fb07a" stroke-width="4" stroke-linecap="round"/><g fill="#ffb3d1" stroke="#e283aa" stroke-width="1.2"><circle cx="34" cy="37" r="5"/><circle cx="47" cy="30" r="5.5"/><circle cx="73" cy="30" r="5.5"/><circle cx="86" cy="37" r="5"/></g><circle cx="60" cy="27" r="7" fill="#fff2a8" stroke="#e8c94f" stroke-width="1.4"/>',
};
const tricTrac = {
  name: 'Tric-Trac', body: '#efc39a',
  back: '<path d="M22 72L-1 56Q4 76 20 84ZM98 72L121 56Q116 76 100 84Z" fill="#efc39a" stroke="#a37a57" stroke-width="2.2" stroke-linejoin="round"/>',
  extra: '<path d="M22 84Q26 119 60 117Q94 119 98 84Q80 95 60 90Q40 95 22 84Z" fill="#fff" stroke="#d5d0e2" stroke-width="2"/>',
  front: '<path d="M22 53Q38 16 74 -4Q79 4 73 14Q90 28 98 53Q60 36 22 53Z" fill="#3f9c6b" stroke="#28704a" stroke-width="2.2" stroke-linejoin="round"/><path d="M23 51Q60 35 97 51" fill="none" stroke="#f0c14b" stroke-width="5" stroke-linecap="round"/><g transform="translate(104 92) rotate(24)"><path d="M-2.5 -4H2.5V28H-2.5Z" fill="#8a6242"/><path d="M-13 -15H13V-3H-13Z" fill="#8a8fa8" stroke="#565a70" stroke-width="1.8" stroke-linejoin="round"/></g>',
};
const mokko = {
  name: 'Mokko', body: '#8f7062', ears: 'cat', inner: '#c9a191',
  back: '<path d="M34 40L30 24L43 32L45 14L56 28L62 10L68 28L79 14L80 32L92 24L88 42Z" fill="#5f463c"/>',
  front: '<ellipse cx="60" cy="86" rx="17" ry="11.5" fill="#cfa596" stroke="#5f463c" stroke-width="2"/><ellipse cx="54" cy="85" rx="2.6" ry="4" fill="#5f463c"/><ellipse cx="66" cy="85" rx="2.6" ry="4" fill="#5f463c"/><path d="M41 96Q34 92 36 82Q42 86 46 92ZM79 96Q86 92 84 82Q78 86 74 92Z" fill="#fffaf0" stroke="#b8a68c" stroke-width="1.4"/>',
};
const nema = {
  name: 'Nema', body: '#d3bd9f', ears: 'cat', inner: '#a98f70', belly: '#f2e7d6',
  extra: '<circle cx="44" cy="70" r="15.5" fill="#fffaf0" stroke="#a98f70" stroke-width="2"/><circle cx="76" cy="70" r="15.5" fill="#fffaf0" stroke="#a98f70" stroke-width="2"/>',
  front: '<path d="M53 78Q60 74 67 78L60 91Z" fill="#f5a83c" stroke="#b8711a" stroke-width="1.8" stroke-linejoin="round"/><path d="M36 36Q60 22 84 36" fill="none" stroke="#6fa868" stroke-width="4" stroke-linecap="round"/><g fill="#8fc487" stroke="#5a9152" stroke-width="1"><ellipse cx="40" cy="30" rx="9" ry="4" transform="rotate(-40 40 30)"/><ellipse cx="80" cy="30" rx="9" ry="4" transform="rotate(40 80 30)"/><ellipse cx="54" cy="24" rx="8" ry="3.6" transform="rotate(-70 54 24)"/><ellipse cx="66" cy="24" rx="8" ry="3.6" transform="rotate(70 66 24)"/></g><g fill="#fff" stroke="#cfd8c8" stroke-width="1"><circle cx="56" cy="32" r="3.2"/><circle cx="64" cy="32" r="3.2"/><circle cx="60" cy="27" r="3.2"/></g>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  bourdon: icon('<path d="M14 30Q32 14 50 30Q54 50 32 52Q10 50 14 30Z" fill="#c8553d" stroke="#8d3526" stroke-width="2"/><path d="M24 26L16 5M34 22L36 3M43 25L54 9" stroke="#7a5636" stroke-width="5" stroke-linecap="round"/><path d="M20 38Q32 46 44 38" fill="none" stroke="#f0c14b" stroke-width="3" stroke-linecap="round"/>'),
  lyre: icon(`<g transform="translate(32 34) scale(1.45)">${LYRE}</g>`),
  flute: icon('<g stroke="#8a6a2e" stroke-width="1.6"><rect x="8" y="12" width="9" height="42" rx="4" fill="#e8c878"/><rect x="18" y="12" width="9" height="36" rx="4" fill="#dcb965"/><rect x="28" y="12" width="9" height="30" rx="4" fill="#e8c878"/><rect x="38" y="12" width="9" height="24" rx="4" fill="#dcb965"/><rect x="48" y="12" width="9" height="18" rx="4" fill="#e8c878"/></g><path d="M6 24H58" stroke="#c8553d" stroke-width="5" stroke-linecap="round"/>'),
  tambour: icon('<ellipse cx="32" cy="42" rx="24" ry="12" fill="#a5672c"/><path d="M8 28V42M56 28V42" stroke="#a5672c" stroke-width="2"/><path d="M8 28V42Q32 60 56 42V28Z" fill="#c98a4b"/><path d="M12 34L22 48L32 38L42 48L52 34" fill="none" stroke="#fff3d6" stroke-width="2"/><ellipse cx="32" cy="28" rx="24" ry="11" fill="#fff3dc" stroke="#a5672c" stroke-width="2.4"/><path d="M36 24L56 8" stroke="#7a5636" stroke-width="4" stroke-linecap="round"/><circle cx="35" cy="25" r="4" fill="#7a5636"/>'),
  carnyx: icon('<path d="M24 60V24Q24 10 38 9" fill="none" stroke="#a87400" stroke-width="7" stroke-linecap="round"/><path d="M24 60V24Q24 10 38 9" fill="none" stroke="#f0c14b" stroke-width="4" stroke-linecap="round"/><path d="M34 3Q48 0 56 9L60 6L58 14L50 15L58 19Q46 24 36 17Z" fill="#f0c14b" stroke="#a87400" stroke-width="2" stroke-linejoin="round"/><circle cx="46" cy="9" r="2" fill="#5b3f00"/><path d="M33 4L28 -1L40 2Z" fill="#a87400"/>'),
  torque: icon('<path d="M22 50A22 22 0 1 1 42 50" fill="none" stroke="#a87400" stroke-width="10" stroke-linecap="round"/><path d="M22 50A22 22 0 1 1 42 50" fill="none" stroke="#ffcf3f" stroke-width="6.5" stroke-linecap="round"/><path d="M22 50A22 22 0 1 1 42 50" fill="none" stroke="#a87400" stroke-width="6" stroke-dasharray="1.5 7"/><circle cx="22" cy="50" r="7" fill="#ffdf70" stroke="#a87400" stroke-width="2"/><circle cx="42" cy="50" r="7" fill="#ffdf70" stroke="#a87400" stroke-width="2"/>'),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const RE_DRONE = [50, 57]; // Ré et La graves
const QUESTION = tune('D4:2 F4 G4:2 A4 C5:2 A4 G4:3');
const ANSWER = tune('A4:2 G4 F4:2 E4 D4:2 E4 D4:3');
const TUNES = [
  join(QUESTION, ANSWER),
  tune('A4:2 B4 C5:2 B4 A4 G4 F4 E4:3 | F4:2 G4 A4:2 F4 E4 F4 E4 D4:3'),
  tune('D4 E4 F4 G4:2 E4 F4 G4 A4 D5:3 | C5 A4 G4 F4:2 E4 F4:2 E4 D4:3'),
  tune('D5:2 C5 A4:2 G4 A4:2 F4 G4:3 | F4 G4 A4 C5:2 A4 G4 F4 E4 D4:3'),
];
const JIG = hits('X-xx-xX-xx-x');
const DEGREES = [
  '1:2 3 5:2 3 4:2 3 2:3 | 3:2 2 1:2 0 1:6',
  '5:2 4 3:2 1 0:2 1 3:3 | 5 4 3 2:2 0 1:6',
  '1 2 3 5:2 6 7:2 5 3:3 | 4:2 3 0:2 2 1:6',
  '8:2 7 5:2 3 4 3 1 3:3 | 0:2 2 3:2 2 1:6',
];
const SCALE = '1:2 2:2 3:2 4:2 5:2 6:2 7:2 8:4';
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const inMode = (mode, tonic, text, instrument = 'lyre') => ({ pulse: 0.25, parts: [{ instrument, notes: modeTune(mode, tonic, text) }], drone: [{ midis: tonic === 67 ? [55, 62] : RE_DRONE }] });

const COLORS = { bourdon: '#e0a92e', lyre: '#e58b4a', flute: '#45b3e6', tambour: '#e0665a', carnyx: '#8f7bd6', torque: '#d99a00' };
const DARK = 'mystérieux comme la brume';
const BRIGHT = 'lumineux comme une fête';

const COMPOSE = {
  type: 'compose', slots: 4, pulse: 0.2, tonic: 62, preview: 'lyre',
  start: 'Quelle recette va-t-on inventer ?',
  ask: 'Choisis quatre phrases à verser dans le chaudron. Touche une carte pour l’écouter et l’ajouter.',
  hint: 'Hmm, la potion reste en suspens… Touche la dernière case pour la vider, puis termine par une carte 🏠 qui rentre à la maison, sur le Ré.',
  praise: 'Écoutez ! Le chaudron chante de nouveau ! 🎶',
  cookLabel: '🫧 Goûter la potion', doneLabel: 'C’est ma recette ! ✨',
  layers: ['bourdon', 'lyre', 'flute', 'tambour', 'carnyx'].map((id) => ({ id, name: { bourdon: 'Bourdon', lyre: 'Lyre', flute: 'Flûte', tambour: 'Tambour', carnyx: 'Carnyx' }[id], color: COLORS[id] })),
  cards: [
    { id: 'rosee', name: 'Rosée', color: '#5cbdf0', notes: QUESTION },
    { id: 'plume', name: 'Plume', color: '#b197fc', notes: tune('A4 B4 C5 D5:2 C5 B4 A4 G4 A4:3') },
    { id: 'mousse', name: 'Mousse', color: '#6fbf73', notes: tune('F4:2 G4 A4:2 F4 G4:2 E4 C4:3') },
    { id: 'miel', name: 'Miel', color: '#f0b429', home: true, notes: ANSWER },
    { id: 'etincelle', name: 'Étincelle', color: '#ff8a5c', home: true, notes: tune('D5 C5 A4 G4 F4 E4 F4:2 E4 D4:3') },
    { id: 'gui', name: 'Gui', color: '#4fc3a1', home: true, notes: tune('E4 F4 G4 A4:2 C4 E4:2 C4 D4:3') },
  ],
  arrange(phrases, layers) {
    const melody = join(...phrases);
    const beats = melody.beats;
    const up = (notes) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + 12 })), { beats: notes.beats });
    const parts = [];
    if (layers.has('lyre') || !layers.has('flute')) parts.push({ instrument: 'lyre', notes: melody, vel: 0.85 });
    if (layers.has('flute')) parts.push({ instrument: 'flute', notes: layers.has('lyre') ? up(melody) : melody, vel: layers.has('lyre') ? 0.4 : 0.7 });
    if (layers.has('tambour')) parts.push({ instrument: 'tambour', notes: loop(JIG, beats), vel: 0.55 });
    if (layers.has('carnyx')) parts.push({ instrument: 'carnyx', notes: loop(tune('D3:4 -:8'), beats), vel: 0.5 });
    return { pulse: 0.2, parts, drone: layers.has('bourdon') ? [{ midis: RE_DRONE }] : [] };
  },
};

export default {
  id: 'gaule',
  title: 'Le chaudron enchanté',
  subtitle: 'Un village gaulois, des lutins, des fées et une potion de musique',
  color: '#4f9d69',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 20Q6 40 24 41Q42 40 38 20Z" fill="currentColor"/><ellipse cx="24" cy="20" rx="16.5" ry="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M13 39L10 45M35 39L38 45" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><path d="M27 14.500V4.500L34 3V11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24.500" cy="14" r="2.800" fill="currentColor"/><circle cx="31.500" cy="11.500" r="2.800" fill="currentColor"/></svg>',
  intro: 'Au village de Clairmousse, un grand chaudron chante toutes les nuits. Mais ce matin… silence ! Sa potion de musique s’est évaporée, et ses cinq sons se sont cachés dans la forêt. {ami} et toi, vous partez les retrouver !',
  outro: 'Le chaudron chante de nouveau, et tout Clairmousse danse ! Tu peux rejouer chaque étape, et inventer une nouvelle recette quand tu veux.',
  // Lyre et flûte dans le vieux mode de Ré, sur une quinte tenue comme par une vielle.
  music: {
    mode: 're', tonic: 62, bar: 6, pulse: 0.42, leads: [['lyre', 0.5], ['flute', 0.3]], kinds: ['seul', 'duo', 'berce', 'calme'],
    pad: { kind: 'anche', chords: [[1, 5], [1, 5], [0, 4], [1, 5]], vel: 0.8 },
    ostinato: [{ instrument: 'lyre', vel: 0.2, octave: -12, cell: '1 5 8 5 8 5 | 1 5 9 5 8 5' }],
    cells: ['5:3 4 3 2 | 1:6', '1 2 3 5:3 | 4:2 3 2:3', '8:2 7 5:3 | 6 5 4 5:3', '3 4 5 4:3 | 3 2 0 1:3', '5 7 8 7:3 | 5 4 3 4:3', '1:2 -2 1:3 | 2 3 2 1:3', '8:3 7:2 5 | 5:6', '5 4 3 4 3 2 | 3 2 0 1:3'],
    steps: {
      village: { mode: 'sol', tonic: 67, pulse: 0.38, leads: [['lyre', 0.5], ['flute', 0.26, -12]], cells: ['1 2 3 5:3 | 6 5 3 2:3', '5:2 3 2 3 5 | 1:6', '3:2 4 5:2 6 | 5:3 3:3', '6 5 3 5:3 | 2 3 2 1:3', '1:2 0 -2:2 0 | 1:6'] },
      source: { pulse: 0.46, leads: [['lyre', 0.45, 12], ['flute', 0.28]], kinds: ['duo', 'duo', 'echo', 'berce'], pad: { kind: 'verre', chords: [[1, 5], [3, 7], [4, 8], [1, 5]], vel: 0.6 }, ostinato: [{ instrument: 'lyre', vel: 0.2, cell: '1 3 5 8 5 3' }] },
      forge: { pulse: 0.36, leads: [['flute', 0.3], ['lyre', 0.5, -12]], kinds: ['berce', 'marche', 'seul'], ostinato: [{ instrument: 'tambour', vel: 0.1, hits: 'X--x--' }, { instrument: 'lyre', vel: 0.18, octave: -12, cell: '1:3 5:2 5' }] },
      menhirs: { pulse: 0.6, rest: [8, 16], leads: [['flute', 0.3], ['carnyx', 0.14, -12]], kinds: ['echo', 'calme', 'seul', 'echo'], pad: { kind: 'souffle', chords: [[1, 5], [0, 4]], vel: 0.9 } },
      fete: { mode: 'sol', tonic: 67, pulse: 0.33, kinds: ['berce', 'duo', 'canon', 'berce'], leads: [['lyre', 0.5], ['flute', 0.26, -12]], cells: ['5 6 5 3:3 | 2 3 2 1:3', '1 2 3 5:3 | 6 5 3 5:3', '8:2 6 5:2 3 | 2:3 3:3', '3 2 1 2:3 | 0 -2 0 1:3', '5:2 6 7:2 6 | 5:3 2:3'], ostinato: [{ instrument: 'tambour', vel: 0.09, hits: 'X--x-x' }, { instrument: 'lyre', vel: 0.2, octave: -12, cell: '1 5 8 5 8 5 | 0 4 7 4 7 4' }] },
    },
  },
  bag: 'Dans le chaudron',
  replayLabel: '🎶 Écouter ma recette',
  reward: { accessory: 'torque', name: 'Torque celte', text: 'Le torque est un collier rigide, souvent en or ou en bronze. Les Celtes le portaient autour du cou. {ami} peut le porter aussi !' },

  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#d9eff1"/><circle cx="596" cy="46" r="20" fill="#fff3c4"/>
    <path d="M0 150Q110 70 250 145T490 110T680 92V340H0Z" fill="#c2e3bb"/>
    <path d="M0 225Q170 165 340 225T680 190V340H0Z" fill="#a6d49c"/>
    <path d="M236 340Q276 300 322 262T378 205Q386 186 372 172L390 170Q408 190 400 214Q384 262 350 292T306 340Z" fill="#98cfe8"/>
    <path d="M272 326q6 -6 12 0t12 0M304 300q5 -5 10 0t10 0M352 258q5 -5 10 0t10 0M376 214q4 -4 8 0t8 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
    ${fir(24, 214, 0.9)}${oak(52, 236, 0.8)}${oak(134, 296, 0.75)}${fir(20, 318, 0.8)}
    ${amanita(44, 292, 0.8)}${amanita(112, 262, 0.55)}${amanita(62, 316, 0.55)}
    ${hut(150, 152, 0.62)}${hut(232, 142, 0.75)}${hut(268, 170, 0.55)}
    ${lights([[262, 252, 2.4], [338, 296, 2], [276, 296, 1.8], [350, 240, 2.2]])}
    ${hut(448, 158, 0.62)}<path d="M452 112Q444 98 454 88T450 66" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>${fire(480, 164, 0.5)}
    ${menhir(468, 292, 0.62)}${menhir(556, 300, 0.8, false)}${menhir(584, 268, 0.5, false)}
    <g fill="#fff" opacity=".6"><rect x="440" y="270" width="110" height="9" rx="4.5"/><rect x="500" y="294" width="130" height="9" rx="4.500"/><rect x="460" y="314" width="90" height="8" rx="4"/></g>
    ${cauldron(646, 172, 0.62)}${oak(560, 128, 0.62)}${amanita(660, 236, 0.6)}${fir(630, 300, 0.8)}
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M95 262Q130 215 178 212"/><path d="M212 212Q250 226 288 264"/><path d="M318 268Q360 250 398 214"/><path d="M430 212Q470 226 500 256"/><path d="M526 254Q566 226 598 190"/></g></svg>`,

  steps: [
    {
      id: 'amanites', name: 'La clairière aux amanites', learn: 'le bourdon', pos: [12, 82], ambience: 'foret', color: COLORS.bourdon,
      scene: scene('#dff1e4', '#b9ddb0', '#93c98a', `${oak(60, 170, 1.3)}${oak(620, 168, 1.4, '#7cb574')}${fir(150, 164, 1)}${amanita(250, 214, 1.5)}${amanita(312, 224, 0.9)}${amanita(430, 212, 1.2)}${amanita(372, 230, 0.6)}${amanita(500, 226, 0.8)}${lights([[210, 90, 2], [470, 80, 2.4], [350, 60, 1.8]])}`),
      who: { creature: bodo, role: 'l’ami des champignons' },
      story: [
        'Bzzz… Oh, de la visite ! Je m’appelle Bodo, et j’habite ici, parmi les amanites.',
        'Tu cherches les sons du chaudron ? Le premier, c’est moi qui le garde. Enfin… c’est moi qui le FAIS ! Bzzzzzz !',
        'Regarde mes champignons autant que tu veux, mais n’y touche jamais : les amanites rouges à points blancs sont toxiques !',
      ],
      discover: {
        title: 'Le bourdon',
        text: 'En musique, un bourdon est une note grave qui ne s’arrête jamais, pendant que la mélodie se promène au-dessus.',
        demos: [
          { label: 'La mélodie seule', score: { parts: [{ instrument: 'flute', notes: TUNES[0] }] } },
          { label: 'Le bourdon seul', score: { parts: [], drone: [{ midis: RE_DRONE, to: 14 }] } },
          { label: 'Les deux ensemble', score: { parts: [{ instrument: 'flute', notes: TUNES[0] }], drone: [{ midis: RE_DRONE }] } },
        ],
        pads: { instrument: 'flute', midis: [62, 65, 67, 69, 72, 74], drone: RE_DRONE, text: 'Lance le bourdon et invente une mélodie : ici, toutes les notes vont bien ensemble !' },
        truth: 'La cornemuse et la vielle à roue ont un bourdon : une partie de l’instrument tient toujours la même note.',
        legend: 'Quand des champignons poussent en rond, on raconte que les fées et les lutins ont dansé là toute la nuit.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', emoji: '🐝', goal: 4,
        ask: 'Entends-tu le bourdon sous la mélodie ?',
        hint: 'Écoute tout en bas, dans le grave : est-ce que ça fait « bzzzz » sans s’arrêter ?',
        choices: (level) => [
          { id: 'avec', label: 'Avec bourdon', color: COLORS.bourdon },
          { id: 'sans', label: 'Sans bourdon', color: '#5cbdf0' },
          ...(level > 0 ? [{ id: 'stop', label: 'Il s’arrête en chemin', color: '#e36fc6' }] : []),
        ],
        question(level) {
          const answer = oneOf(level > 0 ? ['avec', 'sans', 'stop'] : ['avec', 'sans']);
          const notes = level > 0 ? oneOf(TUNES) : oneOf([QUESTION, ANSWER, tune('A4:2 B4 C5:2 B4 A4 G4 F4 E4:3')]);
          const drone = answer === 'sans' ? [] : [{ midis: RE_DRONE, vel: level > 1 ? 0.55 : 0.85, ...(answer === 'stop' ? { to: notes.beats / 2 } : {}) }];
          return { answer, score: { pulse: 0.24, parts: [{ instrument: oneOf(['flute', 'lyre']), notes }], drone } };
        },
      },
      win: 'Bzzz, bravo ! Tu as une oreille de bourdon !',
      souvenir: { id: 'bourdon', listen: 1, name: 'Le bourdon', icon: ICON.bourdon, text: 'Un grondement tout doux, à verser au fond du chaudron.' },
    },
    {
      id: 'village', name: 'Le village de Clairmousse', learn: 'la lyre', pos: [28.5, 62], ambience: 'village', color: COLORS.lyre,
      scene: scene('#ffeccf', '#cfe2ae', '#a9cf8c', `${hut(90, 186, 1.35)}${hut(210, 172, 0.95)}${hut(604, 186, 1.4)}${oak(500, 166, 1)}${cauldron(352, 214, 1, null)}${amanita(150, 224, 0.6)}`),
      who: { creature: luta, role: 'la barde' },
      story: [
        'Bienvenue à Clairmousse ! Je suis Luta, la barde. Ici, je raconte des histoires en musique.',
        'Regarde notre grand chaudron : plus une bulle, plus un son ! Et depuis qu’il s’est tu, les cordes de ma lyre sont toutes mélangées.',
        'Tu sais lire les notes ? À chaque bonne réponse, une corde retrouvera sa place !',
      ],
      discover: {
        title: 'La lyre',
        text: 'On pince les cordes de la lyre avec les doigts. Une corde fine et bien tendue donne un son aigu ; une corde plus épaisse donne un son grave.',
        demos: [
          { label: 'Un air de lyre', score: { pulse: 0.26, parts: [{ instrument: 'lyre', notes: TUNES[1] }] } },
          { label: 'Avec le bourdon de Bodo', score: { pulse: 0.26, parts: [{ instrument: 'lyre', notes: TUNES[1] }], drone: [{ midis: RE_DRONE, vel: 0.6 }] } },
        ],
        pads: { instrument: 'lyre', midis: [62, 64, 65, 67, 69, 71, 72], text: 'Voici une lyre à sept cordes. À toi de jouer !' },
        truth: 'À Paule, en Bretagne, on a retrouvé une statue gauloise vieille de plus de 2000 ans. Le personnage tient une lyre à sept cordes !',
        legend: 'Dans une légende irlandaise, une harpe magique connaît trois airs : un pour rire, un pour pleurer et un pour dormir.',
      },
      challenge: { type: 'exercise', category: 'reading', instrument: 'lyre', goal: 5, praise: 'Une corde de réparée !', hint: 'Pas grave ! Regarde la bonne réponse : on essaie une autre corde.' },
      win: 'Ma lyre est réparée ! Quel beau son, merci !',
      souvenir: { id: 'lyre', name: 'La lyre', icon: ICON.lyre, text: 'Sept cordes qui brillent comme du miel.' },
    },
    {
      id: 'source', name: 'La source aux fées', learn: 'la question et la réponse', pos: [44.5, 79], ambience: 'source', color: COLORS.flute,
      scene: scene('#dcecf8', '#b7dcc9', '#8fcaa4', `<path d="M250 240Q300 200 330 178Q348 150 330 112L372 112Q390 154 384 178Q396 206 452 240Z" fill="#a5d8ef"/><path d="M340 120Q356 152 350 176M362 120Q374 152 366 178" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>${fir(70, 172, 1.4)}${oak(150, 168, 1)}${fir(618, 170, 1.5)}${oak(540, 164, 1.1)}${amanita(220, 222, 0.7)}${lights([[180, 80, 3], [270, 60, 2.4], [420, 84, 3], [500, 56, 2.2], [350, 90, 2], [462, 150, 2.4], [236, 140, 2]])}`),
      who: { creature: sylvette, role: 'la fée de la source' },
      story: [
        'Chuuut… Écoute l’eau. Je suis Sylvette, la fée de la source. Ici, tout ce qu’on joue revient en écho.',
        'Les fées ne disent pas bonjour : elles jouent une petite phrase, et on leur répond pareil !',
        'Je commence, et tu me renvoies l’écho. D’accord ?',
      ],
      discover: {
        title: 'La question et la réponse',
        text: 'Une mélodie ressemble souvent à une conversation. La question reste en l’air, comme si on attendait la suite. La réponse, elle, rentre à la maison.',
        demos: [
          { label: 'La question ☁️', score: { pulse: 0.26, parts: [{ instrument: 'flute', notes: QUESTION }] } },
          { label: 'La réponse 🏠', score: { pulse: 0.26, parts: [{ instrument: 'flute', notes: ANSWER }] } },
          { label: 'Les deux', score: { pulse: 0.26, parts: [{ instrument: 'flute', notes: TUNES[0] }] } },
        ],
        pads: { instrument: 'flute', midis: [62, 64, 65, 67, 69, 71, 72], text: 'Une flûte de Pan : plus le tuyau est court, plus le son est aigu.' },
        truth: 'En 1906, on a retrouvé une flûte de Pan en bois au fond d’un puits, sur le site d’Alésia.',
        legend: 'Dans les contes celtiques, les fées aiment les sources et les lacs, comme la Dame du Lac des histoires du roi Arthur.',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'flute',
        hint: 'Presque ! Réécoute : est-ce que la mélodie monte ou descend ?',
        pads: [[62, 65, 67, 69], [62, 65, 67, 69, 72], [62, 64, 65, 67, 69, 71, 72]],
        lengths: [[2, 3, 3], [3, 3, 4, 4], [4, 4, 5, 5]],
      },
      win: 'Quel bel écho ! La source te chante merci.',
      souvenir: { id: 'flute', name: 'La flûte de Pan', icon: ICON.flute, text: 'Un souffle léger, pour faire monter les bulles.' },
    },
    {
      id: 'forge', name: 'La forge des lutins', learn: 'le rythme de gigue', pos: [61, 62], ambience: 'forge', color: COLORS.tambour,
      scene: scene('#ffdcc2', '#dbbf9f', '#b99a7c', `${hut(100, 190, 1.5)}<path d="M108 88Q96 66 112 50T104 14" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".6"/>${fire(232, 208, 1.5)}<g transform="translate(350 214)"><path d="M-30 -36H34Q50 -34 54 -26Q34 -22 18 -20V-6H28V2H-22V-6H-12V-20Q-28 -22 -30 -36Z" fill="#6d7188" stroke="#4b4e61" stroke-width="2.5" stroke-linejoin="round"/></g>${cauldron(470, 214, 0.8, null)}${fir(620, 176, 1.4, '#6f8f5c')}${lights([[250, 130, 2], [220, 110, 1.6], [270, 90, 1.8]], '#ffb35c')}`),
      who: { creature: tricTrac, role: 'le lutin forgeron' },
      story: [
        'Tric, trac, tric, trac ! Entre, entre, mais attention, ça chauffe ! Moi, c’est Tric-Trac, le lutin forgeron.',
        'C’est ici qu’on a forgé le grand chaudron. Au rythme de la gigue, évidemment !',
        'Écoute mon marteau, puis tape comme lui. Et si on se trompe, on recommence : le métal a l’habitude !',
      ],
      discover: {
        title: 'Le rythme de gigue',
        text: 'Dans une gigue, chaque temps se partage en trois petits coups : 1-2-3, 4-5-6. On appuie sur le 1 et sur le 4, et les pieds se mettent à danser tout seuls !',
        demos: [
          { label: 'Trois petits coups', score: { pulse: 0.22, parts: [{ instrument: 'enclume', notes: hits('XxxXxxXxxXxx') }] } },
          { label: 'Long, court', score: { pulse: 0.22, parts: [{ instrument: 'enclume', notes: hits('X-xX-xX-xX-x') }] } },
          { label: 'Une vraie gigue', score: { pulse: 0.18, parts: [{ instrument: 'lyre', notes: join(TUNES[2], TUNES[3]) }, { instrument: 'tambour', notes: loop(JIG, 48), vel: 0.6 }], drone: [{ midis: RE_DRONE, vel: 0.5 }] } },
        ],
        truth: 'On ne connaît aucune musique écrite par les Gaulois. La gigue est bien plus jeune : elle vient des îles Britanniques.',
        legend: 'En Bretagne, les lutins s’appellent des korrigans. On dit qu’ils dansent la nuit autour des vieilles pierres.',
      },
      challenge: {
        type: 'rhythm', skill: 'reading', instrument: 'enclume', emoji: '🔨', labels: ['TRAC !', 'tric'],
        hint: 'C’est presque ça ! Tape bien en même temps que les ronds pleins s’allument.',
        pulse: [0.3, 0.26, 0.22],
        patterns: [
          [{ name: 'Trac — trac —', hits: 'X--X--' }, { name: 'Long, court', hits: 'X-xX-x' }, { name: 'Un, deux, trois, hop !', hits: 'XxxX--' }],
          [{ name: 'Long, court', hits: 'X-xX-x' }, { name: 'Un, deux, trois, hop !', hits: 'XxxX--' }, { name: 'Le pas du lutin', hits: 'X-xXxx' }],
          [{ name: 'Le pas du lutin', hits: 'X-xXxx' }, { name: 'La cabriole', hits: 'XxxX-x' }, { name: 'La pirouette', hits: 'X-x-xx' }],
        ],
      },
      win: 'Tric, trac, bravo ! Tu forges comme un vrai lutin !',
      souvenir: { id: 'tambour', listen: 2, name: 'Le tambour', icon: ICON.tambour, text: 'Un battement régulier, pour bien remuer la potion.' },
    },
    {
      id: 'menhirs', name: 'Les menhirs dans la brume', learn: 'la couleur des modes', pos: [75.5, 77], ambience: 'brume', color: COLORS.carnyx,
      scene: scene('#dcdcec', '#b9c4cf', '#94ab9f', `${menhir(80, 206, 1.6)}${menhir(180, 192, 1, false)}${menhir(300, 184, 0.8)}${menhir(420, 190, 1, false)}${menhir(520, 196, 1.2)}${menhir(624, 206, 1.7, false)}<g fill="#fff" opacity=".5"><rect x="-20" y="150" width="260" height="20" rx="10"/><rect x="180" y="190" width="300" height="22" rx="11"/><rect x="420" y="140" width="280" height="20" rx="10"/></g>`),
      who: { creature: mokko, role: 'le gardien des pierres' },
      story: [
        'Groumf ! Qui marche dans ma brume ? Ah, c’est toi et {ami}. Je suis Mokko, le gardien des pierres.',
        'Le dernier son se cache ici : c’est la voix du carnyx, la grande trompe des Gaulois.',
        'Mais mes menhirs changent d’humeur. Dis-moi la couleur de leur musique, et la brume se lèvera !',
      ],
      discover: {
        title: 'La couleur des modes',
        text: 'Un mode, c’est une famille de notes qui a sa propre couleur. Joue seulement les touches blanches du piano : de Ré à Ré, c’est mystérieux. De Sol à Sol, c’est lumineux !',
        demos: [
          { label: 'Mode de Ré 🌫️', score: inMode('re', 62, SCALE) },
          { label: 'Mode de Sol ☀️', score: inMode('sol', 67, SCALE) },
          { label: 'Le carnyx !', score: { pulse: 0.24, parts: [{ instrument: 'carnyx', notes: tune('D3:3 A3:2 D3 A3:6') }] } },
        ],
        truth: 'Le carnyx était une longue trompe en bronze, tenue bien droite. À Tintignac, en Corrèze, on en a retrouvé un avec une tête de sanglier ! Les menhirs, eux, ont des milliers d’années de plus que les Gaulois.',
        legend: 'On raconte en Bretagne que, la nuit de Noël, certains menhirs quittent leur place pour aller boire à la rivière.',
      },
      challenge: {
        type: 'quiz', skill: 'chords', icon: icon(menhir(32, 58, 0.78)), goal: 4,
        ask: 'De quelle couleur est la musique des pierres ?',
        hint: 'Écoute la gamme de chaque mode avec les boutons, puis compare : plutôt sombre ou plutôt claire ?',
        choices: (level) => [
          { id: 're', label: 'Mode de Ré', sub: DARK, color: '#7d86b8' },
          { id: 'sol', label: 'Mode de Sol', sub: BRIGHT, color: '#f0b429' },
          ...(level > 1 ? [{ id: 'do', label: 'Mode de Do', sub: 'clair comme un ciel bleu', color: '#5cbdf0' }] : []),
        ],
        // Au début, chaque mode part de sa propre note. Ensuite, tous partent de Ré : seule la couleur change.
        compare: (level) => [
          { label: '🌫️ Gamme de Ré', score: inMode('re', 62, SCALE) },
          { label: '☀️ Gamme de Sol', score: inMode('sol', level > 0 ? 62 : 67, SCALE) },
          ...(level > 1 ? [{ label: '🌤️ Gamme de Do', score: inMode('do', 62, SCALE) }] : []),
        ],
        question(level) {
          const answer = oneOf(level > 1 ? ['re', 'sol', 'do'] : ['re', 'sol']);
          return { answer, score: inMode(answer, answer === 'sol' && level === 0 ? 67 : 62, oneOf(DEGREES), oneOf(['lyre', 'flute'])) };
        },
      },
      win: 'Groumf, magnifique ! La brume se lève… et voici le carnyx !',
      souvenir: { id: 'carnyx', listen: 2, name: 'Le carnyx', icon: ICON.carnyx, text: 'Une voix de sanglier en bronze, pour réveiller la potion.' },
    },
    {
      id: 'fete', name: 'La fête du chaudron', learn: 'la composition', pos: [89.5, 53], ambience: 'fete', color: COLORS.torque,
      scene: scene('#4d4a7a', '#5b6f82', '#4f7a68', `<circle cx="560" cy="46" r="24" fill="#fff3c4"/>${lights([[80, 40, 1.6], [180, 70, 1.4], [260, 30, 1.8], [420, 56, 1.4], [480, 26, 1.6], [640, 90, 1.5]], '#fff')}${hut(80, 190, 1.2)}${hut(610, 188, 1.2)}${menhir(190, 186, 0.8)}${menhir(500, 184, 0.8)}${fire(344, 232, 1.4)}${cauldron(344, 214, 1.4, '#b197fc')}${amanita(250, 226, 0.8)}${amanita(440, 228, 0.8)}${lights([[300, 100, 2.4], [390, 80, 2.8], [340, 60, 2]], '#d9c8ff')}`),
      who: { creature: nema, role: 'la druidesse' },
      story: [
        'Hou-hou ! Les cinq sons sont revenus ! Je suis Nema, la druidesse de Clairmousse.',
        'Bodo, Luta, Sylvette, Tric-Trac, Mokko… tout le monde est là, autour du chaudron.',
        'Il ne manque que la recette. Et cette nuit, c’est toi qui la composes !',
      ],
      discover: {
        title: 'La recette d’un morceau',
        text: 'Un morceau de musique se prépare comme une potion : on ajoute les ingrédients un par un, et chacun change le goût.',
        demos: [
          { label: '1. Le fond', score: COMPOSE.arrange([QUESTION, ANSWER], new Set(['bourdon', 'lyre'])) },
          { label: '2. Avec le rythme', score: COMPOSE.arrange([QUESTION, ANSWER], new Set(['bourdon', 'lyre', 'tambour'])) },
          { label: '3. Tout ensemble', score: COMPOSE.arrange([QUESTION, ANSWER], new Set(['bourdon', 'lyre', 'tambour', 'flute', 'carnyx'])) },
        ],
        truth: 'Les Celtes fabriquaient de superbes chaudrons. Sur celui de Gundestrup, retrouvé au Danemark, on voit même des joueurs de carnyx !',
        legend: 'Dans une légende irlandaise, le chaudron du Dagda n’est jamais vide : chacun repart rassasié.',
      },
      challenge: COMPOSE,
      win: 'Quelle potion ! Tout le village danse grâce à toi !',
      souvenir: { id: 'torque', listen: 2, name: 'Le torque de Clairmousse', icon: ICON.torque, text: 'Le cadeau du village pour te remercier.' },
    },
  ],
};
