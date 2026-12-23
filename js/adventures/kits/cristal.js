// Kit de l'aventure « La grotte de cristal » (voir ../kit.js) : des sons qui durent, une gamme lumineuse,
// une lampe d'explorateur, et trois défis : ranger des pierres à l'oreille, faire pousser un accord, accorder un cristal.
import { getCtx, stopMusic } from '../../audio.js';
import { bed, between, calls } from '../../ambience.js';
import { filter, gain, noise, osc, playInstrument, voice } from '../../instruments.js';
import { freqOfMidi, midiToNote, noteName, noteSubName, STEP_COLORS } from '../../music.js';
import { staffSVG } from '../../staff.js';
import { animate, fr, h, shuffle } from '../../ui.js';
import { notePads } from '../challenges.js';
import { registerKit } from '../kit.js';

// ---------- Dessins partagés avec l'histoire ----------
/** Couleurs d'un cristal : face claire, face, face sombre, contour. */
export const GEMS = {
  bleu: ['#dcf4ff', '#92d3f8', '#5fa9e2', '#3f7fbd'],
  violet: ['#efe2ff', '#bd9bf3', '#9169d8', '#6844ad'],
  rose: ['#ffdfec', '#f9a3c8', '#dd70a4', '#ae4a7c'],
  vert: ['#dcfbea', '#8be3bd', '#4dbb92', '#2f8c6c'],
  or: ['#fff5cc', '#ffdb70', '#eeae37', '#b47a14'],
  corail: ['#ffe3d8', '#ffb092', '#ee7f62', '#b8523a'],
  nuit: ['#c9cbea', '#9a9dcf', '#7276b0', '#50548c'],
};
const n1 = (v) => Number(v.toFixed(1));
/** Un cristal taillé, posé sur (x, y), de largeur w et de hauteur hh, penché de `a` degrés. */
export function gem(x, y, w, hh, color = 'bleu', a = 0) {
  const [light, mid, dark, edge] = GEMS[color];
  const s = hh - w * 0.75; // hauteur des épaules, sous la pointe
  const [l, r, i, j] = [-w / 2, w / 2, -w * 0.16, w * 0.2].map(n1);
  const top = `${n1(w * 0.04)} ${n1(-hh)}`;
  return `<g transform="translate(${n1(x)} ${n1(y)})${a ? ` rotate(${a})` : ''}"><path d="M${l} 0V${n1(-s)}L${top}L${r} ${n1(-s)}V0Z" fill="${mid}"/><path d="M${l} 0V${n1(-s)}L${top}L${i} ${n1(-s * 0.92)}V0Z" fill="${light}"/><path d="M${r} 0V${n1(-s)}L${top}L${j} ${n1(-s * 0.92)}V0Z" fill="${dark}"/><path d="M${l} 0V${n1(-s)}L${top}L${r} ${n1(-s)}V0Z" fill="none" stroke="${edge}" stroke-width="${n1(Math.max(1.2, w * 0.06))}" stroke-linejoin="round"/></g>`;
}
/** Petit éclat de lumière à quatre branches. */
export const spark = (x, y, r, fill = '#fff') => `<path d="M${x} ${n1(y - r)}Q${n1(x + r * 0.16)} ${n1(y - r * 0.16)} ${n1(x + r)} ${y}Q${n1(x + r * 0.16)} ${n1(y + r * 0.16)} ${x} ${n1(y + r)}Q${n1(x - r * 0.16)} ${n1(y + r * 0.16)} ${n1(x - r)} ${y}Q${n1(x - r * 0.16)} ${n1(y - r * 0.16)} ${x} ${n1(y - r)}Z" fill="${fill}"/>`;

// ---------- Instruments ----------
/** Une couche du son : un partiel qui s'éteint tout seul. */
function partial(c, t0, env, add, freq, amount, fade, type = 'sine') {
  const o = osc(c, type, freq);
  const g = gain(c, amount);
  g.gain.setValueAtTime(amount, t0);
  g.gain.setTargetAtTime(0, t0 + 0.01, fade);
  o.connect(g).connect(env);
  add.source(o);
  add.node(g);
  return o;
}
/** Les graves paraissent plus faibles : on compense un peu. */
const lift = (midi) => 1 + Math.max(0, 62 - midi) / 26;

/** Bol de cristal : une attaque douce, puis un son pur qui dure et frémit à peine. */
function cristal(midi, { dur = 1.4, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const ring = Math.min(5, 0.9 + dur * 1.2);
  return voice(opts, ring, (c, t0, env, add) => {
    const amp = vel * 0.3 * lift(midi);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.014);
    env.gain.setTargetAtTime(amp * 0.5, t0 + 0.05, 0.25);
    env.gain.setTargetAtTime(0, t0 + ring * 0.45, ring * 0.16);
    [-1.4, 1.4].forEach((cents) => {
      const o = osc(c, 'sine', f);
      o.detune.value = cents;
      const g = gain(c, 0.5);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    partial(c, t0, env, add, f * 2, 0.1, ring * 0.25);
    partial(c, t0, env, add, f * 2.71, 0.17, 0.3);
    partial(c, t0, env, add, Math.min(9000, f * 5.18), 0.09, 0.09);
  });
}

/** Lithophone : une lame de pierre. Un « toc » net, puis une note courte, plus longue pour les grandes pierres. */
function lithophone(midi, { vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const body = Math.min(0.34, 0.2 * (330 / f) ** 0.6);
  return voice(opts, body * 6 + 0.1, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.52 * Math.sqrt(lift(midi)), t0 + 0.002);
    partial(c, t0, env, add, f, 0.85, body);
    partial(c, t0, env, add, f * 2.76, 0.32, body * 0.3);
    partial(c, t0, env, add, Math.min(11000, f * 5.4), 0.2, 0.022);
    const click = noise(c);
    const band = filter(c, 'bandpass', 2600, 0.9);
    const g = gain(c, 0.6);
    g.gain.setValueAtTime(0.6, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.028);
    click.connect(band).connect(g).connect(env);
    add.source(click);
    add.node(band, g);
  });
}

/**
 * Goutte d'eau : la note monte d'un coup (« plo-c ! »), puis s'arrête. `room` : temps que la salle met à se taire.
 * La réverbération est un nuage de copies très douces de la note, qui arrive juste après elle.
 */
function drop(room) {
  return (midi, { vel = 0.75, ...opts } = {}) => {
    const f = freqOfMidi(midi);
    return voice(opts, Math.max(0.75, room * 1.15), (c, t0, env, add) => {
      env.gain.setValueAtTime(vel * 0.76 * Math.sqrt(lift(midi)), t0);
      const o = osc(c, 'sine', f);
      o.frequency.setValueAtTime(f * 0.62, t0);
      o.frequency.exponentialRampToValueAtTime(f, t0 + 0.045);
      const g = gain(c, 0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.5, t0 + 0.006);
      g.gain.setTargetAtTime(0, t0 + 0.05, 0.095);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
      partial(c, t0 + 0.02, env, add, f * 2, 0.09, 0.05);
      if (!room) return;
      const wet = gain(c, 0);
      wet.gain.setValueAtTime(0.0001, t0);
      wet.gain.linearRampToValueAtTime(room > 2 ? 0.2 : 0.15, t0 + 0.11);
      wet.gain.setTargetAtTime(0, t0 + 0.14, room / 4.2);
      wet.connect(env);
      add.node(wet);
      [[-3.5, 0.42], [0, 0.55], [3.5, 0.42]].forEach(([cents, a]) => {
        const s = osc(c, 'sine', f);
        s.detune.value = cents;
        const sg = gain(c, a);
        s.connect(sg).connect(wet);
        add.source(s);
        add.node(sg);
      });
      const air = noise(c);
      const band = filter(c, 'bandpass', f, 45);
      const ag = gain(c, 1.6);
      air.connect(band).connect(ag).connect(wet);
      add.source(air);
      add.node(band, ag);
    });
  };
}

/** Géode : mille petites pointes. Une attaque brillante, et des harmoniques aigus qui scintillent. */
function geode(midi, { dur = 1.2, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const ring = Math.min(4, 0.8 + dur * 1.1);
  return voice(opts, ring, (c, t0, env, add) => {
    const amp = vel * 0.27 * lift(midi);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.004);
    env.gain.setTargetAtTime(0, t0 + ring - 0.3, 0.07);
    partial(c, t0, env, add, f, 0.9, ring * 0.3, 'triangle');
    partial(c, t0, env, add, f * 2, 0.32, ring * 0.2);
    partial(c, t0, env, add, f * 3, 0.16, ring * 0.12);
    const o = osc(c, 'sine', Math.min(8000, f * 6));
    const g = gain(c, 0.1);
    g.gain.setValueAtTime(0.1, t0);
    g.gain.setTargetAtTime(0, t0 + 0.02, ring * 0.14);
    const twinkle = osc(c, 'sine', 9);
    const depth = gain(c, 0.5);
    const shimmer = gain(c, 0.6);
    twinkle.connect(depth).connect(shimmer.gain);
    o.connect(g).connect(shimmer).connect(env);
    add.source(o, twinkle);
    add.node(g, depth, shimmer);
  });
}

// ---------- Défi : ranger les pierres à l'oreille ----------
/** `count` notes de la gamme, à au moins `gap` degrés l'une de l'autre, dans l'ordre. */
export function pickStones(scale, count, gap, rnd = Math.random) {
  for (;;) {
    const at = scale.map((_, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).slice(0, count).map(([, i]) => i).sort((a, b) => a - b);
    if (at.every((x, i) => !i || x - at[i - 1] >= gap)) return at.map((i) => scale[i]);
  }
}

const ROCKS = ['M12 62Q2 40 16 24Q30 6 52 12Q76 14 80 38Q84 60 68 70Q38 80 12 62Z', 'M8 54Q6 26 28 16Q50 6 70 20Q86 34 78 56Q68 76 40 74Q14 72 8 54Z', 'M14 66Q0 46 12 28Q26 10 48 10Q72 12 80 32Q86 54 72 66Q44 78 14 66Z'];
const rock = (i) => `<svg viewBox="0 0 88 80" aria-hidden="true"><path d="${ROCKS[i % 3]}" fill="#a9adba" stroke="#6f7488" stroke-width="3"/><path d="M22 58Q40 66 62 60M58 34q8 4 10 12" fill="none" stroke="#858aa0" stroke-width="3" stroke-linecap="round"/>`
  + '<g class="cristal-moss"><path d="M10 38Q12 12 44 9Q76 10 80 38Q74 48 66 40Q60 54 50 42Q42 58 34 42Q24 54 19 41Q13 47 10 38Z" fill="#7fbf74" stroke="#4f9152" stroke-width="2.4" stroke-linejoin="round"/><path d="M26 26q3 -7 8 -5M48 22q5 -5 9 -1M62 32q3 -4 7 -1" fill="none" stroke="#c4e6a5" stroke-width="3" stroke-linecap="round"/></g></svg>';
/** Grande pierre = grave : chaque marche de la gamme est nettement plus petite que celle d'avant. */
export const stoneSize = (scale, midi) => 1 - (scale.indexOf(midi) / scale.length) * 0.62;

function cristalPierres(api, spec, level) {
  const { counts, gap } = spec.stones[level];
  let round = 0;
  let order = []; // les pierres de cette partie, de la plus grave à la plus aiguë
  let placed = 0;
  let picked = null;
  let misses = 0;
  let busy = false;
  let rocks = [];

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const heap = h('div', { class: 'cristal-heap' });
  const rail = h('div', { class: 'cristal-rail' });
  const placeBtn = h('button', { class: 'btn big', type: 'button', onclick: place });

  const ask = () => fr(placed ? 'Et parmi celles qui restent, laquelle est la plus grave ?' : 'Touche les pierres pour les écouter. Laquelle est la plus grave ?');
  const slot = (midi) => {
    const n = midi && midiToNote(midi);
    return h('span', { class: `cristal-slot${n ? ' full' : ''}`, style: n ? `--c:${STEP_COLORS[n.step]};--k:${stoneSize(spec.scale, midi)}` : '' }, n ? h('strong', {}, noteName(n)) : null, n ? h('small', {}, noteSubName(n, api.secondary)) : null);
  };
  function drawRail() {
    rail.replaceChildren(h('span', { class: 'cristal-end' }, 'grave'), ...order.map((m, i) => slot(i < placed ? m : 0)), h('span', { class: 'cristal-end' }, 'aigu'));
  }
  function select(r) {
    picked = r;
    rocks.forEach((x) => x.el.classList.toggle('picked', x === r));
    placeBtn.disabled = !r;
  }
  function start() {
    order = pickStones(spec.scale, counts[round], gap);
    placed = 0;
    misses = 0;
    busy = false;
    rocks = shuffle(order).map((midi, i) => {
      const r = { midi };
      r.el = h('button', { class: 'pad cristal-rock', type: 'button', 'aria-label': `Pierre ${i + 1}`, style: `--k:${stoneSize(spec.scale, midi)}`, html: rock(i), onclick: () => {
        if (busy) return;
        playInstrument(spec.instrument, midi, { quiet: true });
        animate(r.el, 'ring');
        select(r);
      } });
      return r;
    });
    heap.className = 'cristal-heap';
    heap.replaceChildren(...rocks.map((r) => r.el));
    select(null);
    drawRail();
    status.textContent = ask();
  }
  function place() {
    if (!picked || busy) return;
    if (picked.midi !== order[placed]) {
      misses++;
      api.bad(misses > 1 ? 'Je t’aide : la mousse tombe ! La plus grande pierre a la voix la plus grave.' : spec.hint);
      if (misses > 1) heap.classList.add('bare');
      select(null);
      return;
    }
    picked.el.disabled = true;
    picked.el.classList.add('gone');
    placed++;
    misses = 0;
    heap.classList.remove('bare');
    select(null);
    // La dernière pierre se range toute seule : il n'y a plus rien à comparer.
    if (placed === order.length - 1) {
      placed++;
      rocks.forEach((r) => r.el.classList.add('gone'));
    }
    drawRail();
    if (placed < order.length) { status.textContent = ask(); return; }
    busy = true;
    round++;
    api.progress(round, counts.length);
    api.good();
    status.textContent = fr('Écoute : du plus grave au plus aigu !');
    const step = 0.27;
    order.forEach((m, i) => {
      playInstrument(spec.instrument, m, { delay: 0.6 + i * step });
      api.later(() => animate(rail.children[i + 1], 'ring'), (0.63 + i * step) * 1000);
    });
    api.later(() => (round >= counts.length ? api.done() : start()), (0.6 + order.length * step) * 1000 + 1000);
  }

  placeBtn.append(fr('C’est la plus grave !'));
  api.panel.replaceChildren(h('div', { class: 'ex-stage card' }, status, heap, placeBtn, rail));
  api.key('Enter', place);
  api.progress(0, counts.length);
  start();
}

// ---------- Défi : faire pousser un accord ----------
/** Une note sur deux, à partir de `root` : vers le haut (stalagmite) ou vers le bas (stalactite). */
export function stackNotes(midis, { root, size, down = false }) {
  const i = midis.indexOf(root);
  return Array.from({ length: size }, (_, k) => midis[i + (down ? -2 : 2) * k]);
}

/** Le cristal grandit d'une pointe à chaque note ; `whole` : il est complet, il brille. */
function growingCrystal(count, down, whole) {
  const tips = [[70, 46, 0, 'violet'], [48, 66, -13, 'rose'], [94, 76, 12, 'bleu'], [71, 112, 0, 'or']];
  const tip = ([x, hh, a, c], i) => `<g class="${i === count - 1 ? 'cristal-new' : ''}">${gem(x, 138, i === 3 ? 30 : 26, hh, c, a)}</g>`;
  // La plus haute pointe pousse derrière les autres.
  const shown = tips.slice(0, count).map(tip).reverse().join('');
  return `<svg viewBox="0 0 140 150" aria-hidden="true"><g${down ? ' transform="translate(0 150) scale(1 -1)"' : ''}>${whole ? '<circle cx="70" cy="92" r="58" fill="#ffe9a6" opacity=".55"/>' : ''}${shown}<path d="M14 150Q20 128 50 132Q72 124 96 132Q122 130 128 150Z" fill="#8d87a0" stroke="#645e7a" stroke-width="2.4"/></g>${whole ? spark(22, 40, 11, '#ffcf3f') + spark(118, 58, 9, '#ffcf3f') + spark(108, 20, 7, '#ffcf3f') : ''}</svg>`;
}

function cristalPousse(api, spec, level) {
  const { midis, instrument } = spec;
  const rounds = spec.rounds[level];
  let round = 0;
  let notes = [];
  let count = 1;
  let misses = 0;
  let busy = true;

  const pads = notePads({ instrument, midis, secondary: api.secondary, onPress: press });
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const crystal = h('div', { class: 'cristal-growth' });
  const staff = h('div', { class: 'staff-box cristal-staff' });
  const pad = (m) => pads.buttons[midis.indexOf(m)];
  const name = (m) => noteName(midiToNote(m));

  function draw() {
    const grown = notes.slice(0, count);
    crystal.innerHTML = growingCrystal(count, rounds[round].down, count === notes.length);
    staff.innerHTML = staffSVG({ minWidth: 128, columns: [{ notes: grown.map(midiToNote), color: '#6844ad' }] });
    pads.buttons.forEach((b, i) => { b.classList.toggle('set', grown.includes(midis[i])); b.classList.remove('next'); });
  }
  const chord = (delay, gap) => notes.slice(0, count).forEach((m, i) => playInstrument(instrument, m, { delay: delay + i * gap, dur: 1.6, vel: 0.62 }));
  function start() {
    const r = rounds[round];
    notes = stackNotes(midis, r);
    count = 1;
    misses = 0;
    draw();
    chord(0, 0);
    status.textContent = fr(r.down
      ? `Une stalactite ! Elle descend depuis ${name(r.root)} : saute une note, pose la suivante. Il faut ${r.size} notes.`
      : `Fais pousser un cristal sur ${name(r.root)} : saute une note, pose la suivante. Il faut ${r.size} notes.`);
    busy = false;
  }
  function press(m) {
    if (busy || notes.slice(0, count).includes(m)) return;
    if (m !== notes[count]) {
      misses++;
      const last = midis.indexOf(notes[count - 1]);
      const at = midis.indexOf(m);
      const away = (at - last) * (rounds[round].down ? -1 : 1);
      api.bad(misses > 1 ? `Je t’aide : après ${name(notes[count - 1])}, on saute ${name(midis[last + (rounds[round].down ? -1 : 1)])}, et on pose la note qui brille.`
        : away < 0 ? `Dans l’autre sens ! Ce cristal ${rounds[round].down ? 'descend' : 'monte'}.`
          : away === 1 ? 'Trop serré ! Les pointes se gênent : saute une note.' : spec.hint);
      if (misses > 1) pad(notes[count]).classList.add('next');
      return;
    }
    count++;
    misses = 0;
    draw();
    if (count < notes.length) return;
    busy = true;
    round++;
    status.textContent = fr(`${notes.map(name).join(', ')} : ${notes.length > 3 ? 'quatre étages, et il brille !' : 'un accord de trois notes !'}`);
    api.progress(round, rounds.length);
    api.good();
    chord(0.7, 0.24);
    chord(0.7 + notes.length * 0.24 + 0.15, 0.012);
    notes.forEach((x, i) => api.later(() => pads.flash(midis.indexOf(x)), (0.73 + i * 0.24) * 1000));
    api.later(() => { stopMusic(); if (round >= rounds.length) api.done(); else start(); }, 3700);
  }

  api.panel.replaceChildren(h('div', { class: 'ex-stage card' }, status, h('div', { class: 'cristal-nursery' }, crystal, staff), pads.el));
  api.progress(0, rounds.length);
  start();
}

// ---------- Défi : accorder le cristal ----------
const CHILD = 0.75; // force du son de l'enfant, à côté de celui du cristal : l'onde ne se tait jamais tout à fait
const TOP = 1 + CHILD;
/** Force du son quand deux notes presque pareilles sont décalées de `phase` radians (de 0,25 à 1,75). */
export const beatLevel = (phase) => Math.sqrt(1 + CHILD ** 2 + 2 * CHILD * Math.cos(phase));

const LAKE = { w: 560, h: 236, y: 172, seconds: 2.4 };
const lakeSVG = () => `<svg viewBox="0 0 ${LAKE.w} ${LAKE.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${LAKE.w}" height="${LAKE.h}" fill="#27306e"/><ellipse cx="280" cy="120" rx="250" ry="104" fill="#36438c"/><path d="M0 0H560V34Q548 74 536 34Q520 20 500 30Q488 60 478 28Q450 14 424 24Q414 46 404 22Q360 8 300 14Q230 6 176 20Q164 52 152 22Q130 12 100 26Q88 78 74 30Q50 16 30 34Q18 88 0 46Z" fill="#1c2255"/>`
  + `<g class="cristal-glow"><circle cx="280" cy="112" r="96" fill="#ffe9a6" opacity=".28"/><circle cx="280" cy="112" r="66" fill="#ffe9a6" opacity=".4"/></g><g class="cristal-asleep">${gem(252, 176, 26, 74, 'nuit', -12)}${gem(309, 176, 26, 66, 'nuit', 13)}${gem(280, 178, 42, 132, 'nuit')}</g><g class="cristal-awake">${gem(252, 176, 26, 74, 'rose', -12)}${gem(309, 176, 26, 66, 'bleu', 13)}${gem(280, 178, 42, 132, 'or')}</g>`
  + `<path class="cristal-water" fill="#4f9fd6" opacity=".92"/><path class="cristal-wave" fill="none" stroke="#d6f3ff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`
  + '<g class="cristal-fog"><path d="M-10 240V176Q18 150 52 164Q78 136 118 152Q150 132 186 150Q222 134 252 152Q286 136 318 152Q352 134 388 150Q424 132 456 152Q494 138 520 162Q552 152 572 178V240Z" fill="#aab6e6"/><path d="M-10 240V200Q28 178 66 192Q104 172 148 188Q196 172 238 190Q282 176 326 190Q372 172 414 190Q462 174 502 194Q540 182 572 202V240Z" fill="#cdd6f6"/></g></svg>';

function cristalAccorder(api, spec, level) {
  const rounds = spec.rounds[level];
  let round = 0;
  let target = 0; // position du curseur où les deux sons sont pareils
  let gap = 0; // écart entre les deux sons, en hertz
  let phase = 0;
  let held = 0; // depuis combien de temps l'onde est calme
  let misses = 0;
  let lastFar = 0;
  let solved = true;
  let sound = null;
  let idle = 0;
  let settle = 0;
  let clock = 0;
  let trace = []; // [instant, force] des dernières secondes
  let frame = 0;

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const lake = h('div', { class: 'cristal-lake', html: lakeSVG() });
  const wave = lake.querySelector('.cristal-wave');
  const water = lake.querySelector('.cristal-water');
  const glow = lake.querySelector('.cristal-glow');
  const awake = lake.querySelector('.cristal-awake');
  const slider = h('input', { class: 'cristal-slider', type: 'range', min: 0, max: 1000, step: 10, 'aria-label': 'Ta note : plus grave à gauche, plus aiguë à droite', oninput: moved });
  const control = h('div', { class: 'cristal-control' }, h('span', { 'aria-hidden': 'true' }, '◀'), slider, h('span', { 'aria-hidden': 'true' }, '▶'));
  const now = () => getCtx().currentTime;
  const calm = () => Math.abs(gap) <= rounds[round].zone;

  function hush(fade = 0.08) {
    if (!sound) return;
    sound.env.gain.setTargetAtTime(0, now(), fade);
    for (const o of sound.oscs) o.stop(now() + fade * 8);
    sound = null;
  }
  /** Les deux sons tenus : le cristal, et la note de l'enfant. Ils se taisent quand on ne touche plus à rien. */
  function sing() {
    clearTimeout(idle);
    idle = api.later(() => hush(0.4), 16000);
    if (sound) return;
    const f = freqOfMidi(rounds[round].midi);
    voice({ quiet: true }, 600, (c, t0, env, add) => {
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.17, t0 + 0.25);
      const oscs = [1, CHILD].map((force) => {
        const o = osc(c, 'sine', f);
        const over = osc(c, 'sine', f * 3);
        const g = gain(c, force);
        const og = gain(c, 0.05 * force);
        o.connect(g).connect(env);
        over.connect(og).connect(env);
        add.source(o, over);
        add.node(g, og);
        return [o, over];
      });
      sound = { env, oscs: oscs.flat(), mine: oscs[1], f };
      phase = 0;
      clock = t0;
    });
  }
  function tuneTo(hz) {
    if (!sound) return;
    sound.mine[0].frequency.setValueAtTime(sound.f + hz, now());
    sound.mine[1].frequency.setValueAtTime((sound.f + hz) * 3, now());
  }

  function moved() {
    if (solved) return;
    sing();
    gap = ((Number(slider.value) - target) / 1000) * rounds[round].span;
    clearTimeout(settle);
    settle = api.later(judge, 1300);
  }
  /** L'enfant s'est arrêté ailleurs : on lui dit s'il se rapproche. */
  function judge() {
    if (solved || calm()) return;
    const far = Math.abs(gap);
    if (far < lastFar - 0.2) api.say('L’onde ralentit : tu te rapproches ! Continue…');
    else {
      misses++;
      api.bad(misses > 1 ? 'Je t’aide : suis la flèche qui brille, et attends que l’eau devienne lisse.' : spec.hint);
      if (misses > 1) lake.classList.remove('blind');
    }
    lastFar = far;
    if (misses > 1) control.className = `cristal-control ${gap > 0 ? 'go-left' : 'go-right'}`;
  }

  function draw() {
    frame = requestAnimationFrame(draw);
    const t = now();
    const dt = Math.max(0, Math.min(LAKE.seconds, t - clock));
    clock = Math.max(clock, t);
    let hz = gap;
    if (!solved && calm()) {
      // Dans la bonne zone, les deux sons s'accrochent l'un à l'autre et montent ensemble : l'onde s'éteint.
      const turn = Math.atan2(Math.sin(phase), Math.cos(phase)) / (2 * Math.PI);
      hz = -turn * 2.6;
      held += Math.min(0.1, dt);
    } else held = 0;
    if (!solved) tuneTo(hz);
    // Des petits pas réguliers : l'onde reste ronde, même quand elle va vite.
    const steps = Math.max(1, Math.ceil(dt / 0.01));
    for (let i = 1; i <= steps; i++) {
      phase += (2 * Math.PI * hz * dt) / steps;
      trace.push([t - dt + (dt * i) / steps, solved ? TOP : beatLevel(phase)]);
    }
    const force = trace.at(-1)[1];
    while (trace.length > 2 && trace[0][0] < t - LAKE.seconds) trace.shift();
    // L'onde part du cristal et s'éloigne des deux côtés.
    const half = trace.map(([at, v]) => [((t - at) / LAKE.seconds) * (LAKE.w / 2), LAKE.y + (TOP - v) * 25]).reverse();
    half.push([LAKE.w / 2, half.at(-1)[1]]);
    const line = [...half.map(([x, y]) => [280 - x, y]).reverse(), ...half.map(([x, y]) => [280 + x, y])].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
    wave.setAttribute('d', `M${line}`);
    water.setAttribute('d', `M${line}V${LAKE.h}H0Z`);
    const bright = solved ? 1 : Math.min(1, held / 1.1);
    glow.style.opacity = solved ? 1 : 0.18 + 0.3 * (force / TOP) * (1 - bright) + 0.6 * bright;
    awake.style.opacity = bright;
    lake.classList.toggle('calm', !solved && calm());
    if (!solved && held > 1.1) win();
  }

  function start() {
    const r = rounds[round];
    stopMusic();
    sound = null;
    // Au niveau 0, le curseur part d'un bout ; ensuite, il part du milieu et il faut trouver le bon côté.
    const right = Math.random() < 0.5;
    const from = level ? 500 : right ? 0 : 1000;
    target = (right ? 1 : -1) * 10 * Math.round(between(22, 38)) + 500;
    slider.value = String(from);
    slider.disabled = false;
    gap = ((from - target) / 1000) * r.span;
    lastFar = Math.abs(gap);
    misses = 0;
    held = 0;
    trace = [];
    solved = false;
    control.className = 'cristal-control';
    lake.className = `cristal-lake${r.blind ? ' blind' : ''}`;
    status.textContent = fr(r.blind ? 'La brume cache l’eau ! Fais comme Olmi : cherche la note du cristal avec tes oreilles.' : 'Fais glisser ta note jusqu’à ce que l’eau devienne toute lisse.');
    sing();
    slider.focus({ preventScroll: true });
  }
  function win() {
    const { midi } = rounds[round];
    solved = true;
    slider.disabled = true;
    clearTimeout(settle);
    clearTimeout(idle);
    hush(0.25);
    lake.className = 'cristal-lake lit';
    control.className = 'cristal-control';
    round++;
    status.textContent = fr('L’eau est lisse, et le cristal s’allume !');
    api.progress(round, rounds.length);
    api.good();
    [0, 4, 7, 12].forEach((k, i) => playInstrument(i ? 'geode' : 'cristal', midi + k, { delay: 0.35 + i * 0.14, dur: 1.6, vel: 0.6 }));
    api.later(() => { if (round >= rounds.length) api.done(); else start(); }, 2600);
  }

  const nudge = (d) => () => { slider.value = String(Number(slider.value) + d); moved(); };
  const again = () => { if (!solved) sing(); };
  api.key('ArrowLeft', nudge(-10));
  api.key('ArrowRight', nudge(10));
  api.key(' ', again);
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, lake, control),
    h('div', { class: 'ex-tools' }, h('button', { class: 'btn ghost', type: 'button', onclick: again }, '🔊 Réentendre l’onde')));
  api.onCleanup(() => { cancelAnimationFrame(frame); solved = true; });
  api.progress(0, rounds.length);
  start();
  frame = requestAnimationFrame(draw);
}

// ---------- Tenue : la lampe d'explorateur ----------
const LAMP = '<g stroke-linecap="round" stroke-linejoin="round"><path d="M18 57Q60 37 102 57" fill="none" stroke="#2f4f63" stroke-width="10.5"/><path d="M18 57Q60 37 102 57" fill="none" stroke="#5c8fa8" stroke-width="7"/><path d="M27 53.5l1.5 5M36 50l1.2 5M84 50l-1.2 5M93 53.5l-1.5 5" stroke="#2f4f63" stroke-width="1.8"/>'
  + '<path d="M60 28V22M48.5 31.5l-3.6 -4.6M71.5 31.5l3.6 -4.6" fill="none" stroke="#ffbf2e" stroke-width="3.2"/><circle cx="60" cy="46" r="13" fill="#ffe08a" stroke="#a8741a" stroke-width="2.4"/>'
  + '<path d="M60 36.5L67.5 41V51L60 55.5L52.5 51V41Z" fill="#92d3f8" stroke="#3f7fbd" stroke-width="1.8"/><path d="M60 36.5L52.5 41V51L57 47V42.5Z" fill="#e6f8ff"/><path d="M60 55.5L67.5 51V41L63 43.5V49Z" fill="#5fa9e2"/></g>';

registerKit({
  id: 'cristal',
  // Le mode lydien : la gamme de Do, avec un Fa♯ qui flotte.
  modes: { cristalLydien: [0, 2, 4, 6, 7, 9, 11] },
  instruments: { cristal, lithophone, geode, goutte: drop(0), cristalSalle: drop(1.5), cristalVoute: drop(4.6) },
  events: {
    // Une goutte tombe, et la salle s'en souvient un moment.
    cristalPloc(level) {
      const f = between(620, 1150);
      calls(level, [[f, f * 1.7, 0.07]], { gain: 0.04 });
      calls(level, [[f * 1.7, f * 1.69, 1.5]], { gain: 0.006 });
    },
    cristalCaillou(level) {
      calls(level, Array.from({ length: Math.round(between(3, 6)) }, () => [between(700, 1300), between(420, 600), 0.022]), { type: 'triangle', gain: 0.03, gap: between(0.05, 0.13) });
    },
    cristalTinte(level) {
      const f = between(2300, 3700);
      calls(level, [[f, f * 0.999, 0.9], [f * 1.335, f * 1.334, 1.2]], { gain: 0.006, gap: -0.7 });
    },
    cristalClapot(level) {
      calls(level, [[between(210, 260), 130, 0.16], [between(160, 200), 105, 0.22]], { gain: 0.045, gap: 0.05 });
    },
    // Très loin, quelque chose de grand respire.
    cristalSouffle(level) {
      calls(level, [[98, 98.6, 2.6]], { gain: 0.03 });
    },
  },
  places: {
    cristalGouttes: { beds: (l) => bed(l, 'lowpass', 240, { gain: 0.06, lfo: 0.09 }), events: [['cristalPloc', 1.4, 4]] },
    cristalPierres: { beds: (l) => bed(l, 'lowpass', 170, { Q: 1, gain: 0.12, lfo: 0.08, depth: 0.6 }), events: [['cristalCaillou', 3, 8], ['cristalPloc', 5, 11]] },
    cristalRiviere: { beds: (l) => { bed(l, 'bandpass', 900, { Q: 0.5, gain: 0.026, lfo: 0.4, depth: 0.4 }); bed(l, 'bandpass', 430, { Q: 0.7, gain: 0.036, lfo: 0.23 }); }, events: [['cristalClapot', 2.5, 7], ['cristalTinte', 6, 13]] },
    cristalGeode: { beds: (l) => bed(l, 'lowpass', 200, { gain: 0.06, lfo: 0.07 }), events: [['cristalTinte', 2.5, 7]] },
    cristalLac: { beds: (l) => bed(l, 'lowpass', 210, { gain: 0.08, lfo: 0.12, depth: 0.7 }), events: [['cristalClapot', 2.5, 6], ['cristalPloc', 5, 11]] },
    cristalCoeur: { beds: (l) => bed(l, 'lowpass', 190, { gain: 0.09, lfo: 0.06, depth: 0.7 }), events: [['cristalSouffle', 4, 9], ['cristalTinte', 4, 9]] },
  },
  accessory: { id: 'cristalLampe', name: 'Lampe de cristal', coversEyes: true, svg: LAMP },
  memory: {
    sounds: [
      { id: 'cristal', name: 'Bol de cristal', unlock: ['cristal', 'gouttes'] },
      { id: 'lithophone', name: 'Lithophone', unlock: ['cristal', 'pierres'] },
    ],
    levels: [
      { id: 'cristalLydien', name: 'La gamme de cristal', desc: '7 notes, avec un Fa♯ qui flotte', midis: [60, 62, 64, 66, 67, 69, 71], lights: 'first', color: '#4fb3c9', unlock: ['cristal', 'pierres'] },
    ],
  },
  challenges: { cristalPierres, cristalPousse, cristalAccorder },
  css: `
/* Bols de cristal : de grands bols graves, de petits bols aigus. */
.pads-cristal { align-items: flex-end; width: min(100%, 640px); padding-top: 12px; }
.pads-cristal .pad { justify-content: flex-end; max-width: 98px; min-height: 104px; }
.pads-cristal .pad-body {
  position: relative; width: calc(100% - var(--i) * 4.5%); aspect-ratio: 1.12; border-radius: 6px 6px 50% 50% / 6px 6px 94% 94%;
  border: 2px solid color-mix(in srgb, var(--c) 45%, #3f7fbd); border-top: 0;
  background: linear-gradient(100deg, #fff 10%, color-mix(in srgb, var(--c) 24%, #e9f8ff) 40%, color-mix(in srgb, var(--c) 55%, #c4e7fa));
}
.pads-cristal .pad-body::before {
  content: ''; position: absolute; inset: -11% -2px auto; height: 24%; border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--c) 45%, #3f7fbd); background: color-mix(in srgb, var(--c) 72%, white);
}
/* Lithophone : des lames de pierre posées sur deux cordes, de la plus longue à la plus courte. */
.pads-lithophone { align-items: center; gap: clamp(2px, 0.8vw, 7px); padding: 0 4px; background: linear-gradient(#b98d5c, #b98d5c) 0 calc(var(--len) * 0.27) / 100% 6px no-repeat, linear-gradient(#b98d5c, #b98d5c) 0 calc(var(--len) * 0.7) / 100% 6px no-repeat; }
.pads-lithophone .pad { justify-content: center; }
.pads-lithophone .pad-body {
  height: calc(var(--len) * (1 - var(--i) * 0.062)); margin: calc(var(--len) * var(--i) * 0.031) 0; border-radius: 14px 11px 15px 10px / 12px 16px 11px 15px; border: 2px solid #666b80;
  background: radial-gradient(circle at 50% 50%, var(--c) 0 9px, #fff 9px 11px, transparent 11.5px), linear-gradient(100deg, #c9ccd8, #a3a7b7 55%, #858a9e);
}
/* Géode : des pointes de cristal, qui poussent du sol. */
.pads-geode { align-items: flex-end; gap: clamp(2px, 0.6vw, 6px); }
.pads-geode .pad { justify-content: flex-end; }
.pads-geode .pad-body {
  height: calc(var(--len) * (0.96 - var(--i) * 0.05)); clip-path: polygon(0 100%, 0 30px, 52% 0, 100% 30px, 100% 100%);
  background: linear-gradient(90deg, color-mix(in srgb, var(--c) 28%, white) 0 34%, color-mix(in srgb, var(--c) 62%, white) 34% 70%, color-mix(in srgb, var(--c) 88%, #4a2f86) 70%);
}
.pads-geode .pad.set .pad-body { background: linear-gradient(90deg, color-mix(in srgb, var(--c) 45%, white) 0 34%, var(--c) 34% 70%, color-mix(in srgb, var(--c) 72%, #3b2470) 70%); }
.pads-geode .pad.set strong { text-decoration: underline 3px var(--c); text-underline-offset: 3px; }
.pads-geode .pad.next { animation: pulse 0.9s ease-in-out infinite; }
.pads-geode .pad.next { filter: drop-shadow(0 0 5px #ffb400) drop-shadow(0 0 12px #ffcf3f); }
.cristal-nursery { display: flex; align-items: center; justify-content: center; gap: clamp(10px, 5vw, 48px); width: 100%; }
.cristal-growth { width: clamp(112px, 24vw, 168px); }
.cristal-growth svg { display: block; width: 100%; }
.cristal-new { transform-box: fill-box; transform-origin: 50% 100%; animation: cristalGrow 0.5s cubic-bezier(.3, 1.5, .5, 1) both; }
@keyframes cristalGrow { from { transform: scale(0.2); opacity: 0; } }
.staff-box.cristal-staff { width: clamp(130px, 30vw, 200px); }
/* Les pierres à ranger */
.cristal-heap { display: flex; justify-content: center; align-items: flex-end; gap: clamp(4px, 1.6vw, 14px); width: 100%; min-height: clamp(66px, 16vw, 108px); }
.pad.cristal-rock { max-width: 112px; min-height: 60px; border-radius: 22px; justify-content: flex-end; }
.cristal-rock svg { display: block; width: 100%; transition: transform 0.35s; transform-origin: 50% 100%; }
.cristal-rock.picked { background: #fff3c4; box-shadow: 0 0 0 4px #ffcf3f; }
.cristal-rock.ring svg, .cristal-slot.ring { animation: padLit 0.45s ease-out; }
.pad.cristal-rock.gone { visibility: hidden; }
.cristal-heap.bare .cristal-moss { opacity: 0; transition: opacity 0.4s; }
.cristal-heap.bare .cristal-rock svg { transform: scale(var(--k)); }
.cristal-rail { display: flex; align-items: center; justify-content: center; gap: clamp(4px, 1.2vw, 10px); width: 100%; min-height: 112px; background: linear-gradient(#c9a67c, #c9a67c) 50% 34% / 92% 5px no-repeat, linear-gradient(#c9a67c, #c9a67c) 50% 68% / 92% 5px no-repeat; }
.cristal-end { font-weight: 800; color: var(--ink-soft); background: #fff; padding: 2px 6px; border-radius: 8px; }
.cristal-slot { flex: 0 1 62px; min-width: 0; height: 104px; border-radius: 13px; border: 3px dashed #cfc7e4; background: rgba(255, 255, 255, 0.86); }
.cristal-slot.full { height: calc(var(--k) * 104px); border: 3px solid #666b80; background: linear-gradient(100deg, #d5d8e2, #b2b6c4); border-top: 9px solid var(--c); display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.05; animation: pop 0.35s; }
.cristal-slot small { font-weight: 700; font-size: 0.72rem; }
/* Le lac et son curseur */
.cristal-lake { position: relative; width: min(100%, 620px); aspect-ratio: 560 / 236; border-radius: 20px; overflow: hidden; background: #27306e; }
.cristal-lake svg { display: block; width: 100%; height: 100%; }
.cristal-lake.blind .cristal-wave, .cristal-lake.blind .cristal-water { visibility: hidden; }
.cristal-lake.blind .cristal-glow { visibility: hidden; }
.cristal-fog { opacity: 0; transition: opacity 0.6s; }
.cristal-lake.blind .cristal-fog { opacity: 1; }
.cristal-lake.blind::after { content: '👂'; position: absolute; inset: auto 0 3%; text-align: center; line-height: 1; font-size: clamp(1.4rem, 5vw, 2.4rem); }
.cristal-lake.lit .cristal-awake { animation: cristalLit 0.9s ease-out; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes cristalLit { 40% { transform: scale(1.08); filter: brightness(1.25); } }
.cristal-control { display: flex; align-items: center; gap: 8px; width: min(100%, 620px); }
.cristal-control > span { font-size: 1.5rem; color: #b9b2cc; }
.cristal-control.go-left > span:first-child, .cristal-control.go-right > span:last-child { color: #ff9a1f; animation: pulse 0.8s ease-in-out infinite; text-shadow: 0 0 10px #ffd15c; }
input.cristal-slider { -webkit-appearance: none; appearance: none; flex: 1; width: 100%; height: 72px; margin: 0; background: transparent; cursor: grab; touch-action: none; }
input.cristal-slider:disabled { opacity: 0.55; }
input.cristal-slider:focus-visible { outline: none; }
input.cristal-slider:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px #ffcf3f, 0 4px 12px rgba(40, 30, 90, 0.4); }
input.cristal-slider:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 4px #ffcf3f, 0 4px 12px rgba(40, 30, 90, 0.4); }
input.cristal-slider::-webkit-slider-runnable-track { height: 20px; border-radius: 10px; background: linear-gradient(90deg, #6f7fe0, #6fd0e8, #b794f0); box-shadow: inset 0 2px 4px rgba(40, 30, 90, 0.3); }
input.cristal-slider::-moz-range-track { height: 20px; border-radius: 10px; background: linear-gradient(90deg, #6f7fe0, #6fd0e8, #b794f0); }
input.cristal-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 60px; height: 60px; margin-top: -20px; border-radius: 50%; border: 5px solid #fff; background: radial-gradient(circle at 34% 28%, #fff 0 12%, #a9e4ff 30%, #3f9fdc); box-shadow: 0 4px 12px rgba(40, 30, 90, 0.4); }
input.cristal-slider::-moz-range-thumb { width: 50px; height: 50px; border-radius: 50%; border: 5px solid #fff; background: radial-gradient(circle at 34% 28%, #fff 0 12%, #a9e4ff 30%, #3f9fdc); box-shadow: 0 4px 12px rgba(40, 30, 90, 0.4); }
/* Six cases pour le thème et ses variations : elles tiennent aussi sur un téléphone. */
@media (max-width: 480px) { .slots.stepped[style*="--n:6"] { gap: 2px; } .slots.stepped[style*="--n:6"] .slot strong { font-size: 0.72rem; } .slots.stepped[style*="--n:6"] .slot small { font-size: 0.6rem; } }
`,
});
