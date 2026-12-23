// Kit de l'aventure « La Grèce des Muses » (voir ../kit.js) : lyre-tortue, cithare, aulos, sirène, percussions de bronze
// et de peau, la gamme de Mi à Mi, les bruits du voyage, la couronne de laurier, et le défi du labyrinthe.
import { creatureSVG } from '../../avatars.js';
import { stopMusic } from '../../audio.js';
import { bed, between, calls } from '../../ambience.js';
import { companionSVG } from '../../companion.js';
import { filter, gain, glide, noise, osc, playInstrument, plucked, voice } from '../../instruments.js';
import { freqOfMidi } from '../../music.js';
import { fr, h, pick, shuffle } from '../../ui.js';
import { registerKit } from '../kit.js';
import { join, loop, playScore, hits } from '../score.js';

// ---------- Instruments ----------

/** L'aulos : deux tuyaux à anche double, soufflés ensemble. Un son de hautbois un peu sauvage, qui ondule. */
function aulos(midi, { dur = 0.8, vel = 0.75, to = midi, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.12, dur);
  return voice(opts, dur + 0.25, (c, t0, env, add) => {
    const amp = vel * 0.21;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.028);
    env.gain.setTargetAtTime(amp * 0.82, t0 + 0.05, 0.12);
    env.gain.setTargetAtTime(0, t0 + dur, 0.035);
    // Le timbre du hautbois : un creux dans le grave, deux bosses vers 1000 et 2800 Hz.
    const hp = filter(c, 'highpass', Math.min(420, f * 0.9), 0.6);
    const mouth = filter(c, 'peaking', 1050, 1.5);
    mouth.gain.value = 8;
    const reed = filter(c, 'peaking', 2800, 2);
    reed.gain.value = 7;
    const lp = filter(c, 'lowpass', 5600, 0.5);
    const vib = osc(c, 'sine', 5.6);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.22);
    vibAmt.gain.linearRampToValueAtTime(9, t0 + 0.6);
    vib.connect(vibAmt);
    // Les deux tuyaux jouent la même note, à un cheveu près.
    [[-4, 0.5], [4, 0.42]].forEach(([cents, a]) => {
      const o = osc(c, 'sawtooth', f);
      o.detune.value = cents;
      vibAmt.connect(o.detune);
      if (to !== midi) glide(o.frequency, midi, to, t0, dur);
      const g = gain(c, a);
      o.connect(g).connect(hp);
      add.source(o);
      add.node(g);
    });
    // La langue sur l'anche : un tout petit bruit au départ.
    const tongue = noise(c);
    const tg = gain(c, 0);
    tg.gain.setValueAtTime(0.22, t0);
    tg.gain.exponentialRampToValueAtTime(0.004, t0 + 0.05);
    tongue.connect(tg).connect(mouth);
    hp.connect(mouth).connect(reed).connect(lp).connect(env);
    add.source(tongue, vib);
    add.node(hp, mouth, reed, lp, tg, vibAmt);
  });
}

/** La sirène : une voix qui chante « a », et qui sait glisser d'une note à l'autre (option `to`). */
function sirene(midi, { dur = 0.8, vel = 0.75, to = midi, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.16, dur);
  return voice(opts, dur + 0.4, (c, t0, env, add) => {
    const amp = vel * 0.47;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.07);
    env.gain.setTargetAtTime(amp * 0.85, t0 + 0.1, 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.06);
    const vib = osc(c, 'sine', 5.1);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.25);
    vibAmt.gain.linearRampToValueAtTime(16, t0 + 0.7);
    vib.connect(vibAmt);
    const throat = osc(c, 'sawtooth', f);
    const pure = osc(c, 'sine', f);
    for (const o of [throat, pure]) {
      vibAmt.connect(o.detune);
      if (to !== midi) glide(o.frequency, midi, to, t0, dur);
    }
    // La forme de la bouche : trois résonances, celles de la voyelle « a ».
    [[760, 5, 0.5], [1180, 7, 0.3], [2750, 9, 0.16]].forEach(([hz, q, a]) => {
      const band = filter(c, 'bandpass', hz, q);
      const g = gain(c, a);
      throat.connect(band).connect(g).connect(env);
      add.node(band, g);
    });
    const body = gain(c, 0.34);
    pure.connect(body).connect(env);
    const air = noise(c);
    const airBand = filter(c, 'bandpass', 2400, 1);
    const airGain = gain(c, 0.018);
    air.connect(airBand).connect(airGain).connect(env);
    add.source(throat, pure, vib, air);
    add.node(vibAmt, body, airBand, airGain);
  });
}

/** Le tympanon : une grande peau sur un cadre. En dessous de 50, coup au centre, rond et profond ; au-dessus, près du bord. */
function tympanon(midi, { vel = 0.75, ...opts } = {}) {
  const low = midi < 50;
  const length = low ? 0.62 : 0.2;
  return voice(opts, length + 0.05, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (low ? 0.62 : 0.36), t0);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + length);
    // Une peau ne vibre pas comme une corde : ses harmoniques ne sont pas des multiples entiers.
    const base = low ? 98 : 215;
    [[1, 1], [1.59, 0.4], [2.14, 0.22]].forEach(([k, a], i) => {
      const o = osc(c, 'sine', base * k);
      o.frequency.setValueAtTime(base * k * 1.3, t0);
      o.frequency.exponentialRampToValueAtTime(base * k, t0 + 0.05);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + length / (1 + i * 0.7));
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const palm = noise(c);
    const band = filter(c, 'bandpass', low ? 420 : 1500, 0.8);
    const pg = gain(c, 0);
    pg.gain.setValueAtTime(low ? 0.55 : 0.9, t0);
    pg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.045);
    palm.connect(band).connect(pg).connect(env);
    add.source(palm);
    add.node(band, pg);
  });
}

/** Les crotales : deux petites cymbales de bronze. En dessous de 50, on les laisse sonner (une longue) ; au-dessus, on les étouffe (une brève). */
function crotales(midi, { vel = 0.75, ...opts } = {}) {
  const long = midi < 50;
  const length = long ? 0.95 : 0.13;
  return voice(opts, length + 0.03, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * (long ? 0.32 : 0.36), t0 + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + length);
    // Chaque cymbale a presque la même note que sa jumelle : le bronze « ondule ».
    [[1, 1, 1], [1.004, 0.8, 1], [2.71, 0.42, 0.55], [4.83, 0.2, 0.3]].forEach(([k, a, d]) => {
      const o = osc(c, 'sine', 1720 * k);
      const g = gain(c, a * 0.5);
      g.gain.setValueAtTime(a * 0.5, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.max(0.05, length * d));
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const clink = noise(c);
    const hp = filter(c, 'highpass', 6000, 0.7);
    const cg = gain(c, 0);
    cg.gain.setValueAtTime(0.6, t0);
    cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.03);
    clink.connect(hp).connect(cg).connect(env);
    add.source(clink);
    add.node(hp, cg);
  });
}

// ---------- Tenue : la couronne de laurier ----------
/** Une feuille de laurier, pointe en haut, posée en (x, y) et tournée de `a` degrés. */
const leaf = (x, y, a, s = 1, fill = '#7cc068') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 2Q-6.5 -5 0 -16Q6.5 -5 0 2Z" fill="${fill}" stroke="#3f7d45" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 0V-10" stroke="#3f7d45" stroke-width="1.1" stroke-linecap="round" opacity=".7"/></g>`;
/** Un côté de la couronne : la tige part de la tempe et monte vers le front, une feuille au-dessus, une au-dessous. */
const LAUREL_STEPS = [[21, 57, -8], [27, 50, 8], [34.5, 44.5, 24], [43, 41, 40], [51.5, 39, 56]];
const laurelHalf = LAUREL_STEPS.map(([x, y, a], i) => leaf(x, y, a - 34, 0.88 + i * 0.03, '#8fce74') + leaf(x + 1, y + 1, a + 42, 0.82 + i * 0.03, '#5fae5c')).join('');
const LAUREL = '<path d="M19 60Q30 41 58 39M101 60Q90 41 62 39" fill="none" stroke="#3f7d45" stroke-width="3" stroke-linecap="round"/>'
  + `${laurelHalf}<g transform="matrix(-1 0 0 1 120 0)">${laurelHalf}</g>`
  + '<g fill="#ffd84d" stroke="#b98200" stroke-width="1.4"><circle cx="55.5" cy="36.5" r="3.3"/><circle cx="64.5" cy="36.5" r="3.3"/><circle cx="60" cy="41" r="3.3"/></g>';

// ---------- Défi inédit : le labyrinthe musical ----------
// À chaque carrefour, une petite mélodie. Les couloirs sont dessinés comme des mélodies : un seul a la même forme.
// Le fil d'Ariane se déroule derrière le compagnon ; à la fin, tout le fil forme une mélodie entière.

/** Notes sans dièse ni bémol : l'échelle des couloirs. */
const STEPS = Array.from({ length: 44 }, (_, i) => 45 + i).filter((m) => ![1, 3, 6, 8, 10].includes(m % 12));

/** Forme d'une mélodie, note après note : « + » elle monte, « - » elle descend, « = » elle reste. */
export function contour(notes) {
  return notes.slice(1).map((n, i) => (n.midi > notes[i].midi ? '+' : n.midi < notes[i].midi ? '-' : '=')).join('');
}

/** La forme en mots : « monte, puis descend ». */
export function sayContour(shape) {
  const words = shape.match(/\++|-+|=+/g).map((run) => ({ '+': 'monte', '-': 'descend', '=': 'reste sur la même note' }[run[0]]));
  return words.length > 1 ? `${words.slice(0, -1).join(', ')}, puis ${words.at(-1)}` : words[0];
}

/** La même phrase (rythme et taille des pas), dans une autre forme. Null si elle sort de l'échelle. */
function reshape(notes, shape) {
  let at = STEPS.indexOf(notes[0].midi);
  const out = notes.map((n, i) => {
    if (i) at += { '+': 1, '-': -1, '=': 0 }[shape[i - 1]] * Math.max(1, Math.abs(STEPS.indexOf(n.midi) - STEPS.indexOf(notes[i - 1].midi)));
    return { ...n, midi: STEPS[at] };
  });
  return out.every((n) => n.midi >= 52 && n.midi <= 86) ? Object.assign(out, { beats: notes.beats }) : null;
}

/** Couloirs qui n'ont pas la forme de la mélodie, tous différents entre eux. `simple` : seulement son reflet (monte / descend). */
export function wrongWays(notes, count, simple = false, rnd = Math.random) {
  const shape = contour(notes);
  const n = shape.length;
  const top = Math.ceil(n / 2);
  const mirror = [...shape].map((s) => ({ '+': '-', '-': '+', '=': '=' }[s])).join('');
  const others = ['+'.repeat(n), '-'.repeat(n), '='.repeat(n), '+'.repeat(top) + '-'.repeat(n - top), '-'.repeat(top) + '+'.repeat(n - top), [...shape].reverse().join('')];
  for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
  const out = [];
  for (const s of simple ? [mirror] : [mirror, ...others]) {
    if (out.length >= count) break;
    if (s === shape || out.some((x) => contour(x) === s)) continue;
    const way = reshape(notes, s);
    if (way) out.push(way);
  }
  return out;
}

/** Hauteurs en % (0 en haut) pour dessiner des mélodies à la même échelle. */
function heights(notes, room, perStep) {
  const at = notes.map((n) => STEPS.indexOf(n.midi));
  const mid = (Math.max(...at) + Math.min(...at)) / 2;
  return at.map((d) => 50 - (d - mid) * Math.min(perStep, room));
}
const span = (notes) => { const at = notes.map((n) => STEPS.indexOf(n.midi)); return Math.max(1, Math.max(...at) - Math.min(...at)); };
const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
/** Tracé qui s'étire avec sa case, sans que le trait change d'épaisseur. */
const strokes = (list) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${list.map(([d, color, w, cls = '']) => `<path class="${cls}" d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`;
const THREAD = '#e5484d';

function labyrinthe(api, spec, level) {
  const song = pick(spec.songs[level]);
  const pulse = spec.pulse[level];
  const { instrument } = spec;
  let round = 0;
  let misses = 0;
  let walking = false;
  let ways = [];
  let timers = [];
  const after = (fn, ms) => { timers.push(api.later(fn, ms)); };
  const hush = () => {
    timers.splice(0).forEach(clearTimeout);
    stopMusic();
    maze.classList.remove('listening');
    maze.querySelectorAll('.gl-tile.lit').forEach((t) => t.classList.remove('lit'));
  };

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const friend = h('div', { class: 'gl-walker gl-friend', html: companionSVG(api.profile, { mood: 'happy', size: '100%' }) });
  const baby = h('div', { class: 'gl-walker gl-baby', html: creatureSVG(spec.follower, { mood: 'happy', size: '100%' }) });
  const hall = h('button', { class: 'gl-hall', type: 'button', 'aria-label': 'Réécouter la mélodie', onclick: () => replay() });
  const rows = h('div', { class: 'gl-ways' });
  const maze = h('div', { class: 'gl-maze' }, hall, rows, baby, friend);
  const ball = h('span', { class: 'gl-ball' });
  const drawing = h('div', { class: 'gl-drawing' });
  const map = h('div', { class: 'gl-map', 'aria-hidden': 'true' }, drawing, ball);
  const caption = h('small', { class: 'gl-caption' }, 'Le fil d’Ariane');
  const replayBtn = h('button', { class: 'btn ghost', type: 'button', onclick: () => replay() }, '🔁 Réécouter');

  // ----- Le grand dessin du fil : tout le chemin parcouru -----
  const whole = join(...song);
  const wide = span(whole);
  const low = Math.min(...whole.map((n) => STEPS.indexOf(n.midi)));
  const last = whole.at(-1).at;
  const spots = whole.map((n) => [4 + (n.at / last) * 92, 84 - ((STEPS.indexOf(n.midi) - low) / wide) * 66]);
  function drawMap(count) {
    const gates = song.slice(1).map((_, i) => { const x = 4 + (song.slice(0, i + 1).reduce((s, p) => s + p.beats, 0) / last) * 92 - 1.5; return [`M${x} 12V88`, '#fff', 1.5, 'gl-gate']; });
    drawing.innerHTML = strokes([...gates, ...(count > 1 ? [[line(spots.slice(0, count)), THREAD, 5]] : [])])
      + spots.slice(0, count).map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join('');
    const [x, y] = spots[Math.max(0, count - 1)];
    ball.style.left = `${x}%`;
    ball.style.top = `${y}%`;
  }

  // ----- Les couloirs -----
  /** Dessine un couloir : la route de pierre suit la mélodie, une dalle par note. */
  function corridor(notes, i, room) {
    const ys = heights(notes, room, 17);
    const end = notes.at(-1).at;
    const pts = notes.map((n, k) => [15 + (n.at / end) * 70, ys[k]]);
    const road = line([[-4, pts[0][1]], ...pts, [104, pts.at(-1)[1]]]);
    const btn = h('button', {
      class: 'answer gl-way', type: 'button', 'aria-label': `Couloir ${i + 1} : ${sayContour(contour(notes))}`, dataset: { contour: contour(notes) },
      onclick: () => choose(way),
      html: `${strokes([[road, '#8a5f3d', 34], [road, '#f6e4bd', 27], ['', THREAD, 5, 'gl-line']])}${pts.map(([x, y]) => `<i class="gl-tile" style="left:${x}%;top:${y}%"></i>`).join('')}<span class="kbd" aria-hidden="true">${i + 1}</span>`,
    });
    const way = { notes, pts, btn, tiles: [...btn.querySelectorAll('.gl-tile')], thread: btn.querySelector('.gl-line') };
    return way;
  }
  /** Pose les marcheurs : le compagnon en tête, le bébé Minotaure un pas derrière. */
  function put(el, x, y) { el.style.left = `${x}px`; el.style.top = `${y}px`; }
  function toHall() {
    put(friend, hall.offsetLeft + hall.offsetWidth * 0.62, hall.offsetTop + hall.offsetHeight * 0.5);
    put(baby, hall.offsetLeft + hall.offsetWidth * 0.3, hall.offsetTop + hall.offsetHeight * 0.62);
  }
  const spot = (way, k) => [rows.offsetLeft + way.btn.offsetLeft + (way.pts[k][0] / 100) * way.btn.offsetWidth, rows.offsetTop + way.btn.offsetTop + (way.pts[k][1] / 100) * way.btn.offsetHeight];

  /** Joue une phrase. `way` : ses dalles s'allument en même temps. @returns {number} durée en ms */
  function sing(notes, way = null, each = null) {
    notes.forEach((n, k) => {
      playInstrument(instrument, n.midi, { delay: 0.12 + n.at * pulse, dur: n.len * pulse * 0.95, vel: 0.85 });
      if (way || each) after(() => {
        if (way) { way.tiles.forEach((t, i) => t.classList.toggle('lit', i === k)); }
        each?.(k);
      }, (0.15 + n.at * pulse) * 1000);
    });
    return (0.15 + notes.beats * pulse) * 1000;
  }
  function listen() {
    hush();
    maze.classList.add('listening');
    status.textContent = fr('Écoute bien la mélodie…');
    const right = ways.find((w) => w.right);
    const ms = sing(song[round], misses > 1 ? right : null);
    after(() => {
      maze.classList.remove('listening');
      right.tiles.forEach((t) => t.classList.remove('lit'));
      status.textContent = fr(misses > 1 ? 'Touche le couloir où les dalles se sont allumées.' : 'Quel couloir a la même forme ? Touche-le !');
    }, ms);
  }
  const replay = () => { if (!walking) listen(); };

  function start() {
    walking = false;
    misses = 0;
    const right = song[round];
    const all = shuffle([right, ...wrongWays(right, spec.ways[level] - 1, level === 0)]);
    const room = 54 / Math.max(...all.map(span));
    ways = all.map((notes, i) => Object.assign(corridor(notes, i, room), { right: notes === right }));
    rows.replaceChildren(...ways.map((w) => w.btn));
    maze.classList.remove('walking');
    toHall();
    status.textContent = '';
    after(listen, 700);
  }

  function choose(way) {
    if (walking || way.btn.disabled) return;
    hush();
    if (way.right) { walk(way); return; }
    misses++;
    way.btn.classList.add('bad');
    way.btn.disabled = true;
    api.bad(misses > 1 ? 'Je t’aide : regarde bien les dalles qui s’allument.' : `Oh, un cul-de-sac ! Ce couloir ${sayContour(contour(way.notes))}. Et la mélodie ?`);
    // On compare à l'oreille : d'abord le mauvais couloir, puis la mélodie à suivre.
    after(() => {
      status.textContent = fr('Ce couloir-là chante comme ça…');
      const ms = sing(way.notes, way);
      after(listen, ms + 350);
    }, 900);
  }

  function walk(way) {
    walking = true;
    way.btn.classList.add('good');
    maze.classList.add('walking');
    status.textContent = fr('On déroule le fil !');
    api.good();
    api.progress(round + 1, song.length);
    const before = song.slice(0, round).reduce((s, p) => s + p.length, 0);
    after(() => {
      const ms = sing(way.notes, way, (k) => {
        put(friend, ...spot(way, k));
        if (k) put(baby, ...spot(way, k - 1));
        way.thread.setAttribute('d', line([[-4, way.pts[0][1]], ...way.pts.slice(0, k + 1)]));
        drawMap(before + k + 1);
      });
      after(() => {
        round++;
        if (round < song.length) start(); else finale();
      }, ms + 450);
    }, 650);
  }

  /** La sortie : on suit tout le fil, et on entend la mélodie entière. */
  function finale() {
    hush();
    maze.hidden = true;
    replayBtn.hidden = true;
    caption.hidden = true;
    map.classList.add('whole');
    map.append(baby, friend);
    const at = (k) => [(spots[k][0] / 100) * map.offsetWidth, (spots[k][1] / 100) * map.offsetHeight];
    put(friend, ...at(0));
    put(baby, ...at(0));
    api.say('La sortie ! Regarde : ton fil a dessiné toute une mélodie !');
    status.textContent = fr('Écoute le chemin tout entier…');
    after(() => {
      const beats = whole.beats;
      const seconds = playScore({
        pulse, drone: [{ midis: [52, 59], vel: 0.4 }],
        parts: [{ instrument, notes: whole, vel: 0.95 }, { instrument: 'tympanon', notes: loop(hits('X-xxX-X-'), beats), vel: 0.5 }],
      });
      whole.forEach((n, k) => after(() => { put(friend, ...at(k)); if (k) put(baby, ...at(k - 1)); map.style.setProperty('--seen', `${spots[k][0]}%`); }, (0.03 + n.at * pulse) * 1000));
      after(() => api.done(), seconds * 1000 + 900);
    }, 1500);
  }

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card gl-stage' }, status, maze, h('div', { class: 'gl-foot' }, caption, map)),
    h('div', { class: 'ex-tools' }, replayBtn));
  api.key(' ', replay);
  api.onCleanup(() => timers.forEach(clearTimeout));
  api.progress(0, song.length);
  drawMap(0);
  start();
}

// ---------- Style : pads et labyrinthe ----------
const url = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
/** Une carapace vue de dessus, avec ses écailles. */
const SHELL = url('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 96" preserveAspectRatio="none"><path d="M4 62Q6 6 150 4T296 62Q292 92 150 92T4 62Z" fill="#b9813f" stroke="#7d5224" stroke-width="5"/><g fill="#d9a55c" stroke="#8f5f2c" stroke-width="3" stroke-linejoin="round"><path d="M124 22H176L194 46L176 70H124L106 46Z"/><path d="M58 26H108L92 46L108 68H58L38 46Z"/><path d="M242 26H192L208 46L192 68H242L262 46Z"/></g></svg>');
const COQUILLE = url('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><path d="M30 55Q24 55 22 49Q2 38 5 21Q9 5 30 5T55 21Q58 38 38 49Q36 55 30 55Z" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M30 48V12M26 48L16 14M34 48L44 14M23 46L9 24M37 46L51 24" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg>');
const BRICKS = url('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="32"><path d="M0 1H64M0 17H64M16 1V17M48 17V33" stroke="#7d4f33" stroke-width="2" opacity=".35"/></svg>');
/** La frise grecque : un méandre. */
const MEANDRE = url('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="16"><path d="M0 14H20V3H7V10H13" fill="none" stroke="#fff" stroke-width="2.2" opacity=".75"/></svg>');

const CSS = `
.pads-greceTortue { position: relative; isolation: isolate; width: fit-content; min-width: min(100%, 330px); max-width: 100%; padding: 13px clamp(16px, 5vw, 34px) 0; gap: 0; justify-content: center; }
.pads-greceTortue::before { content: ''; position: absolute; z-index: -1; left: 0; right: 0; top: calc(var(--len) - 62px); height: 84px; background: ${SHELL} center / 100% 100% no-repeat; }
.pads-greceTortue::after { content: ''; position: absolute; z-index: -2; left: clamp(6px, 2vw, 14px); right: clamp(6px, 2vw, 14px); top: 0; height: calc(var(--len) - 20px); border: 9px solid #e7cfa0; border-top-color: #9a6a38; border-top-width: 13px; border-bottom: 0; border-radius: 16px 16px 0 0; }
.pads-greceTortue .pad { width: 84px; flex: 0 1 84px; }
.pads-greceTortue .pad-body { height: var(--len); margin-bottom: 16px; background: linear-gradient(var(--c), var(--c)) center top / calc(9px - var(--i) * 0.7px) calc(100% - 24px) no-repeat; filter: drop-shadow(0 0 1.5px #fff); }
.pads-cithare { position: relative; isolation: isolate; padding: 0 clamp(14px, 4vw, 26px); gap: 0; }
.pads-cithare::before { content: ''; position: absolute; z-index: -1; left: 0; right: 0; top: calc(var(--len) - 54px); height: 60px; border-radius: 8px 8px 18px 18px; border: 3px solid #8f5f2c; background: linear-gradient(90deg, #c98a4b, #e6b676 50%, #c98a4b); }
.pads-cithare::after { content: ''; position: absolute; z-index: -2; left: 4px; right: 4px; top: 12px; height: calc(var(--len) - 50px); border-left: 13px solid #c98a4b; border-right: 13px solid #c98a4b; border-top: 11px solid #8f5f2c; border-radius: 10px 10px 0 0; }
.pads-cithare .pad-body { height: var(--len); margin-bottom: 12px; background: linear-gradient(var(--c), var(--c)) center 12px / calc(8px - var(--i) * 0.6px) calc(100% - 26px) no-repeat; filter: drop-shadow(0 0 1.5px #fff); }
.pads-aulos { gap: 0; }
.pads-aulos .pad { max-width: none; }
.pads-aulos .pad-body { height: 100px; background:
  radial-gradient(circle at 50% 27px, #fff 0 4px, var(--c) 5px 12px, #6b431f 13px 14.5px, transparent 15.5px),
  linear-gradient(#8f5f2c, #e6bd80 30%, #b57a3f 80%, #7d5224) 0 8px / 100% 38px no-repeat,
  linear-gradient(#7d5224, #d0a062 30%, #a06a34 80%, #6b431f) 0 58px / 100% 32px no-repeat; }
.pads-aulos .pad:first-of-type .pad-body { border-radius: 4px 0 0 4px; }
.pads-aulos .pad:last-of-type .pad-body { border-radius: 0 18px 18px 0; }
.pads-sirene { align-items: flex-end; gap: clamp(2px, 0.8vw, 6px); }
.pads-sirene .pad-body { aspect-ratio: 1; margin-bottom: calc(5px + var(--i) * clamp(6px, 1.7vw, 14px)); background: ${COQUILLE} center / 62% no-repeat, var(--c); border-radius: 50%; box-shadow: 0 4px 0 color-mix(in srgb, var(--c) 60%, #6a5a86); }

.gl-stage { gap: 12px; }
.gl-stage .adv-ask { min-height: 1.4em; }
.gl-maze { position: relative; width: min(100%, 640px); display: grid; grid-template-columns: clamp(76px, 21vw, 132px) 1fr; border-radius: 18px; border: 4px solid #8a5f3d; background: ${BRICKS}, #c98f63; overflow: hidden; }
.gl-maze[hidden] { display: none; }
.gl-hall { position: relative; border: 0; padding: 0; background: radial-gradient(circle at 46% 52%, #fff3d2 0 22%, #f6e4bd 60%); border-right: 4px solid #8a5f3d; }
.gl-hall::before, .gl-hall::after { position: absolute; left: 0; right: 0; text-align: center; color: #b4452f; font-weight: 800; font-size: 1.5rem; opacity: 0; }
.gl-hall::before { content: '♪'; top: 12%; left: 30%; }
.gl-hall::after { content: '♫'; top: 20%; right: 40%; }
.listening .gl-hall::before { animation: glNote 1s ease-in-out infinite; }
.listening .gl-hall::after { animation: glNote 1s 0.5s ease-in-out infinite; }
@keyframes glNote { 0%, 100% { opacity: 0; transform: translateY(8px); } 40%, 70% { opacity: 1; transform: translateY(-4px); } }
.gl-ways { position: relative; display: grid; gap: 6px; padding: 6px 0; }
.gl-way.answer { height: clamp(66px, 17vw, 92px); min-height: 0; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; overflow: hidden; }
.gl-way.answer:hover:not(:disabled) { background: rgba(255, 255, 255, .22); }
.gl-way.answer:active { transform: none; }
.gl-way svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.gl-way .kbd { left: 6px; top: 4px; color: #fff; opacity: .9; }
.gl-tile { position: absolute; width: 16px; height: 16px; margin: -8px; border-radius: 50%; background: #d8b67c; border: 2px solid #b18a52; transition: transform .12s, background .12s; }
.gl-tile.lit { background: ${THREAD}; border-color: #fff; transform: scale(1.65); }
.gl-way.answer.good { background: rgba(255, 246, 214, .55); animation: none; }
.gl-way.answer.bad { opacity: .55; filter: grayscale(.6); animation: shake .4s; background: none; }
.gl-maze.walking .gl-way:not(.good) { opacity: .4; }
.gl-walker { position: absolute; pointer-events: none; transform: translate(-50%, -72%); transition: left .26s linear, top .26s linear; z-index: 2; }
.gl-walker svg { display: block; width: 100%; height: auto; }
.gl-friend { width: clamp(46px, 13vw, 72px); }
.gl-baby { width: clamp(36px, 10vw, 54px); z-index: 1; }
.gl-foot { width: min(100%, 640px); display: grid; gap: 4px; }
.gl-caption { font-weight: 800; color: var(--ink-soft); text-align: center; }
.gl-map { position: relative; height: 84px; border-radius: 16px; background: ${MEANDRE} 0 4px / 24px 16px repeat-x, linear-gradient(#4b6fa8, #6f94c4); transition: height .6s ease; --seen: 0%; }
.gl-drawing svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.gl-gate { opacity: .4; stroke-dasharray: 3 7; }
.gl-drawing i { position: absolute; width: 9px; height: 9px; margin: -4.5px; border-radius: 50%; background: #fff; border: 2px solid ${THREAD}; }
.gl-ball { position: absolute; width: 24px; height: 24px; margin: -12px; border-radius: 50%; border: 2px solid #a82c3a; background: repeating-linear-gradient(40deg, #f2757c 0 3px, ${THREAD} 3px 6px); transition: left .26s linear, top .26s linear; }
.gl-map.whole { height: clamp(190px, 44vw, 290px); background: ${MEANDRE} 0 4px / 24px 16px repeat-x, linear-gradient(90deg, #ffe7a6 var(--seen), transparent calc(var(--seen) + 14%)), linear-gradient(#5b86bd, #9cc6e4); }
.gl-map.whole .gl-ball { display: none; }
.gl-map.whole .gl-gate { display: none; }
@media (prefers-reduced-motion: reduce) { .gl-walker, .gl-ball, .gl-map { transition: none; } .listening .gl-hall::before, .listening .gl-hall::after { animation: none; opacity: 1; } }
`;

registerKit({
  id: 'grece',
  strings: {
    // Lyre-tortue : cordes de boyau sur une peau tendue ; le son est rond et s'éteint vite.
    greceTortue: { seconds: 1.9, t60: 1.5, bright: 0.34 },
    // Cithare : grande caisse de bois, cordes longues, pour une salle entière.
    cithare: { seconds: 3, t60: 2.8, bright: 0.62 },
  },
  instruments: {
    greceTortue: plucked('greceTortue', { level: 0.34, ring: 0.6, max: 1.9, body: () => ['peaking', 520, 0.9] }),
    cithare: plucked('cithare', { level: 0.33, ring: 1.3, max: 3, body: () => ['peaking', 330, 0.7] }),
    aulos, sirene, tympanon, crotales,
  },
  // L'octave que les Grecs appelaient dorienne : de Mi à Mi, sans dièse ni bémol (le « dorien » d'aujourd'hui part de Ré).
  modes: { greceDorien: [0, 1, 3, 5, 7, 8, 10] },
  events: {
    greceCigale(level) {
      const f = between(4100, 4700);
      calls(level, Array.from({ length: Math.round(between(9, 16)) }, () => [f, f * 1.03, 0.028]), { type: 'triangle', gain: 0.0065, gap: 0.018 });
    },
    greceMouette(level) {
      const f = between(1150, 1450);
      calls(level, Array.from({ length: Math.round(between(1, 3)) }, () => [f, f * 0.7, 0.26]), { type: 'triangle', gain: 0.016, gap: 0.1 });
    },
    // Un appel dans la montagne, qui revient deux fois de plus loin.
    greceAppel(level) {
      const f = between(430, 560);
      [0.034, 0.014, 0.006].forEach((g, i) => setTimeout(() => calls(level, [[f, f * 1.3, 0.14], [f * 1.5, f * 1.34, 0.32]], { gain: g }), i * 620));
    },
    // Très loin dans les couloirs, quelqu'un cherche sa chambre.
    greceMeuh(level) {
      calls(level, [[135, 178, 0.4], [178, 128, 0.6]], { type: 'triangle', gain: 0.038, gap: -0.04 });
    },
    greceSabots(level) {
      calls(level, Array.from({ length: Math.round(between(4, 8)) }, (_, i) => [i % 2 ? 420 : 520, 250, 0.035]), { type: 'triangle', gain: 0.03, gap: 0.12 });
    },
    greceLyre(level) {
      const scale = [329.63, 392, 440, 493.88, 587.33, 659.26];
      const from = Math.floor(between(0, 3));
      calls(level, scale.slice(from, from + 4).map((f) => [f, f * 0.9995, 0.9]), { type: 'triangle', gain: 0.014, gap: -0.68 });
    },
  },
  places: {
    greceGrotte: { beds: (l) => { bed(l, 'lowpass', 210, { gain: 0.08, lfo: 0.1, depth: 0.7 }); bed(l, 'bandpass', 640, { Q: 0.7, gain: 0.022, lfo: 0.13, depth: 0.9 }); }, events: [['drop', 2.5, 6], ['greceLyre', 9, 18]] },
    greceSource: { beds: (l) => { bed(l, 'bandpass', 1450, { Q: 0.5, gain: 0.02, lfo: 0.45, depth: 0.35 }); bed(l, 'bandpass', 460, { gain: 0.035, lfo: 0.14 }); }, events: [['greceCigale', 1.2, 4], ['greceSabots', 6, 13], ['drip', 2, 5]] },
    greceMontagne: { beds: (l) => bed(l, 'bandpass', 380, { Q: 1.3, gain: 0.09, lfo: 0.08, depth: 0.8 }), events: [['greceAppel', 4, 9], ['bell', 5, 11]] },
    greceMer: { beds: (l) => { bed(l, 'bandpass', 520, { Q: 0.5, gain: 0.06, lfo: 0.13, depth: 0.9 }); bed(l, 'highpass', 2600, { Q: 0.4, gain: 0.009, lfo: 0.13, depth: 0.95 }); }, events: [['greceMouette', 3, 8]] },
    greceLabyrinthe: { beds: (l) => bed(l, 'lowpass', 170, { Q: 1, gain: 0.13, lfo: 0.07, depth: 0.6 }), events: [['greceMeuh', 6, 13], ['greceSabots', 4, 9]] },
    greceOlympe: { beds: (l) => { bed(l, 'bandpass', 600, { Q: 0.6, gain: 0.035, lfo: 0.16, depth: 0.7 }); bed(l, 'lowpass', 260, { gain: 0.045, lfo: 0.1 }); }, events: [['greceLyre', 4, 9], ['greceCigale', 4, 9], ['chime', 7, 14]] },
  },
  accessory: { id: 'greceLaurier', name: 'Couronne de laurier', coversEyes: true, svg: LAUREL },
  memory: {
    sounds: [
      { id: 'aulos', name: 'Aulos', unlock: ['grece', 'echo'] },
      { id: 'cithare', name: 'Cithare', unlock: ['grece', 'olympe'] },
    ],
    levels: [
      { id: 'grece', name: 'Les tétracordes jumeaux', desc: '8 notes, de Mi à Mi', midis: [64, 65, 67, 69, 71, 72, 74, 76], lights: 'first', color: '#4f9fc4', unlock: ['grece', 'tortue'] },
    ],
  },
  challenges: { greceLabyrinthe: labyrinthe },
  css: CSS,
});
