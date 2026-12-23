// Kit de l'aventure « Le bal des squelettes » : os, orgue, voix de fantôme, contrebasse, cloche ; le haut-de-forme ;
// et un défi inédit, « apaiser l'accord » : une porte grince (accord tendu), et l'on cherche la clé qui le pose.
import { registerKit } from '../kit.js';
import { getCtx, stopMusic } from '../../audio.js';
import { filter, gain, noise, osc, plucked, playInstrument, voice } from '../../instruments.js';
import { bed, between, calls } from '../../ambience.js';
import { freqOfMidi, midiToFlat, midiToNote, noteName } from '../../music.js';
import { animate, fr, h, shuffle } from '../../ui.js';

// ---------- Instruments ----------

/** Xylophone d'os : un choc sec, un son court et creux. Une note longue se joue en roulement, comme sur le vrai. */
function os(midi, { dur = 0.4, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const ring = Math.max(0.28, 0.75 - (midi - 48) * 0.011);
  const strikes = dur < 0.8 ? 1 : Math.max(2, Math.round(dur / 0.085));
  const gap = strikes > 1 ? dur / strikes : 0;
  return voice(opts, (strikes - 1) * gap + ring + 0.05, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (strikes > 1 ? 0.41 : 0.57), t0);
    // Les lames d'un xylophone sont creusées pour sonner la note, puis une quinte au-dessus de l'octave (× 3).
    const partials = [[1, 1, 1], [3, 0.34, 0.36], [6.1, 0.15, 0.15]].map(([k, a, d]) => {
      const o = osc(c, 'sine', f * k);
      const g = gain(c, 0.0001);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
      return { g, a, d };
    });
    const knock = noise(c);
    const band = filter(c, 'bandpass', 2100, 1.1);
    const kg = gain(c, 0.0001);
    knock.connect(band).connect(kg).connect(env);
    add.source(knock);
    add.node(band, kg);
    for (let i = 0; i < strikes; i++) {
      const t = t0 + i * gap;
      const force = strikes > 1 ? 0.8 + 0.2 * (i % 2) : 1;
      for (const { g, a, d } of partials) {
        g.gain.setValueAtTime(a * force, t);
        g.gain.exponentialRampToValueAtTime(a * force * (gap ? Math.max(0.001, 0.001 ** (gap / (ring * d))) : 0.001), t + (gap || ring * d));
      }
      kg.gain.setValueAtTime(0.75 * force, t);
      kg.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
    }
    const end = t0 + (strikes - 1) * gap + ring;
    if (strikes > 1) partials.forEach(({ g }) => g.gain.exponentialRampToValueAtTime(0.0006, end));
  });
}

let organWave = null;
/** Petit orgue : plusieurs rangées de tuyaux à la fois (la note, son octave, sa quinte…), et le souffle à l'attaque. */
function orgue(midi, { dur = 0.6, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.12, dur);
  return voice(opts, dur + 0.4, (c, t0, env, add) => {
    if (!organWave) {
      const amps = [0, 1, 0.62, 0.34, 0.42, 0.1, 0.2, 0.05, 0.2, 0.03, 0.04, 0.02, 0.06];
      organWave = c.createPeriodicWave(new Float32Array(amps.length), Float32Array.from(amps));
    }
    const amp = vel * 0.3 * (1 + Math.max(0, 57 - midi) / 45) * (1 - Math.max(0, midi - 72) / 70);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.035);
    env.gain.setTargetAtTime(amp * 0.88, t0 + 0.05, 0.12);
    env.gain.setTargetAtTime(0, t0 + dur, 0.06);
    const lp = filter(c, 'lowpass', Math.min(5200, f * 9 + 500), 0.5);
    [[-1.5, 0.6], [1.5, 0.5]].forEach(([cents, a]) => {
      const o = osc(c, 'sine', f);
      o.setPeriodicWave(organWave);
      o.detune.value = cents;
      const g = gain(c, a);
      o.connect(g).connect(lp);
      add.source(o);
      add.node(g);
    });
    lp.connect(env);
    const chiff = noise(c);
    const band = filter(c, 'bandpass', Math.min(6000, f * 4), 3);
    const cg = gain(c, 0);
    cg.gain.setValueAtTime(0.9, t0);
    cg.gain.setTargetAtTime(0.02, t0 + 0.02, 0.025);
    chiff.connect(band).connect(cg).connect(env);
    add.source(chiff);
    add.node(lp, band, cg);
  });
}

/** Voix de fantôme : « houuu », qui arrive par en dessous, tremble un peu, et glisse volontiers d'une note à l'autre. */
function spectre(midi, { dur = 0.8, vel = 0.75, to = midi, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.2, dur);
  return voice(opts, dur + 0.5, (c, t0, env, add) => {
    const amp = vel * 0.36;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.07);
    env.gain.setTargetAtTime(amp * 0.85, t0 + 0.1, 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.085);
    const vib = osc(c, 'sine', 5.1);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.28);
    vibAmt.gain.linearRampToValueAtTime(13, t0 + 0.75);
    vib.connect(vibAmt);
    const mouth = filter(c, 'lowpass', Math.max(620, f * 1.7), 1.1);
    [['triangle', 1, 0.8], ['sine', 1.003, 0.26], ['sine', 2, 0.13], ['sine', 3, 0.05]].forEach(([type, k, a]) => {
      const o = osc(c, type, f * k);
      if (to === midi) {
        o.frequency.setValueAtTime(f * k * 0.965, t0);
        o.frequency.exponentialRampToValueAtTime(f * k, t0 + 0.09);
      } else {
        o.frequency.setValueAtTime(f * k, t0 + dur * 0.3);
        o.frequency.exponentialRampToValueAtTime(freqOfMidi(to) * k, t0 + dur * 0.6);
      }
      vibAmt.connect(o.detune);
      const g = gain(c, a);
      o.connect(g).connect(mouth);
      add.source(o);
      add.node(g);
    });
    mouth.connect(env);
    const breath = noise(c);
    const band = filter(c, 'bandpass', Math.max(500, f * 1.5), 1.6);
    const bg = gain(c, 0.05);
    breath.connect(band).connect(bg).connect(env);
    add.source(breath, vib);
    add.node(vibAmt, mouth, band, bg);
  });
}

/** Contrebasse à l'archet : grave, boisée, lente à démarrer. (Pour les pas de Navet : balPizz.) */
function contrebasse(midi, { dur = 1, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.2, dur);
  return voice(opts, dur + 0.45, (c, t0, env, add) => {
    const amp = vel * 0.25 * (1 + Math.max(0, 50 - midi) / 40);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.11);
    env.gain.setTargetAtTime(amp * 0.85, t0 + 0.14, 0.3);
    env.gain.setTargetAtTime(0, t0 + dur, 0.08);
    const lp = filter(c, 'lowpass', Math.min(2600, f * 7 + 250), 0.7);
    const wood = filter(c, 'peaking', 230, 1.1);
    wood.gain.value = 5;
    [-3, 3].forEach((cents) => {
      const o = osc(c, 'sawtooth', f);
      o.detune.value = cents;
      o.connect(lp);
      add.source(o);
    });
    lp.connect(wood).connect(env);
    const bow = noise(c);
    const band = filter(c, 'bandpass', 900, 0.8);
    const bg = gain(c, 0.12);
    bg.gain.setValueAtTime(0.12, t0);
    bg.gain.setTargetAtTime(0.02, t0 + 0.05, 0.08);
    bow.connect(band).connect(bg).connect(env);
    add.source(bow);
    add.node(lp, wood, band, bg);
  });
}
const balPizz = plucked('balPizz', { level: 0.85, ring: 0.7, max: 1.8, body: (f) => ['lowpass', Math.min(3200, f * 9 + 300), 0.6] });

/** Violons en trémolo : la même note répétée si vite qu'elle tremble. */
function balTremolo(midi, { dur = 1, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.25, dur);
  return voice(opts, dur + 0.3, (c, t0, env, add) => {
    const amp = vel * 0.33;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.06);
    env.gain.setTargetAtTime(0, t0 + dur, 0.06);
    const shake = gain(c, 0.6);
    const lfo = osc(c, 'triangle', 12.5);
    const amt = gain(c, 0.4);
    lfo.connect(amt).connect(shake.gain);
    const lp = filter(c, 'lowpass', Math.min(5600, f * 6 + 400), 0.6);
    const body = filter(c, 'peaking', 1100, 0.9);
    body.gain.value = 4;
    [-6, 0, 6].forEach((cents) => {
      const o = osc(c, 'sawtooth', f);
      o.detune.value = cents;
      const g = gain(c, 0.45);
      o.connect(g).connect(lp);
      add.source(o);
      add.node(g);
    });
    lp.connect(body).connect(shake).connect(env);
    add.source(lfo);
    add.node(shake, amt, lp, body);
  });
}

/** La cloche de l'horloge. Dans une cloche se cache toujours une tierce mineure (× 1,2) : d'où son air sombre. */
function glas(midi, { vel = 0.75, dur = 2.4, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const length = Math.max(1.6, Math.min(3.6, dur + 1));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.3, t0);
    env.gain.setValueAtTime(vel * 0.3, t0 + length - 0.3);
    env.gain.linearRampToValueAtTime(0.0001, t0 + length - 0.02);
    [[0.5, 0.5, 1], [1, 0.85, 0.8], [1.2, 0.5, 0.62], [1.5, 0.24, 0.45], [2, 0.6, 0.42], [2.51, 0.16, 0.24], [3.01, 0.14, 0.2], [4.16, 0.1, 0.12]].forEach(([k, a, d]) => {
      const o = osc(c, 'sine', f * k);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + length * d);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const hit = noise(c);
    const hp = filter(c, 'highpass', 2500, 0.7);
    const hg = gain(c, 0.3);
    hg.gain.setValueAtTime(0.3, t0);
    hg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
    hit.connect(hp).connect(hg).connect(env);
    add.source(hit);
    add.node(hp, hg);
  });
}

// ---------- Défi inédit : apaiser l'accord ----------
// Tout est écrit en demi-tons par rapport à la « maison » (la tonique).

/** Accords tendus : ils contiennent tous la sensible (11, ou −1) et la quarte (5), qui forment le triton. */
const TENSE = {
  triton: [-5, 5, 11],
  frotte: [-5, 5, 8, 11],
  septieme: [-5, 2, 5, 11],
  diminue: [-1, 2, 5, 8],
};
const TENSE_BY_LEVEL = [['triton', 'frotte'], ['triton', 'septieme', 'diminue'], ['frotte', 'septieme', 'diminue']];
/** Les fausses clés de chaque manche. ailleurs : le même accord, plus loin ; cogne : une note se cogne ; presque : une note reste en l'air. */
const FALSE_KEYS = [
  [['ailleurs'], ['ailleurs'], ['ailleurs', 'cogne'], ['ailleurs', 'cogne']],
  [['ailleurs', 'cogne'], ['ailleurs', 'cogne'], ['cogne', 'presque'], ['ailleurs', 'cogne', 'presque']],
  [['cogne', 'presque'], ['ailleurs', 'cogne', 'presque'], ['ailleurs', 'cogne', 'presque'], ['ailleurs', 'cogne', 'presque']],
];
const HOMES = [60, 62, 57, 55, 65]; // Do, Ré, La, Sol, Fa

/** Nombre de paires de notes qui frottent : secondes, septièmes et triton. Zéro : l'accord est posé. */
export function balRubs(midis) {
  let n = 0;
  midis.forEach((a, i) => midis.slice(i + 1).forEach((b) => { if ([1, 2, 6, 10, 11].includes(Math.abs(a - b) % 12)) n++; }));
  return n;
}

/**
 * Une serrure : un accord tendu et ses clés (une seule pose l'accord).
 * @returns {{home:number, minor:boolean, tense:number[], keys:{kind:string, midis:number[]}[]}}
 */
export function balLock(level, round, { rnd = Math.random, not = null } = {}) {
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const home = pick(HOMES.filter((x) => x !== not));
  const minor = rnd() < 0.5;
  const third = minor ? 3 : 4;
  const tense = TENSE[pick(TENSE_BY_LEVEL[level])].map((x) => x + home);
  // Le même accord, glissé tout entier un peu plus haut ou un peu plus bas : il grince toujours autant.
  const slide = pick([1, 2, -2]);
  const kinds = {
    calme: () => [-12, third, 7, 12],
    ailleurs: () => tense.map((x) => x - home + slide),
    cogne: () => pick([[-12, third, 6, 12], [-12, 1, 7, 12], [-12, third, 8, 11]]),
    presque: () => pick([[-12, 5, 7, 12], [-12, 2, 7, 12]]),
  };
  const keys = ['calme', ...FALSE_KEYS[level][round % 4]].map((kind) => ({ kind, midis: kinds[kind]().map((x) => x + home) }));
  return { home, minor, tense, keys };
}

/** Ce qui s'est passé dans l'accord, dit avec le nom des notes : « Si monte sur Do, Fa descend sur Mi ». */
export function balLesson({ home, minor }) {
  const third = home + (minor ? 3 : 4);
  const name = (n) => noteName(n);
  return `${name(midiToNote(home - 1))} monte sur ${name(midiToNote(home))}, ${name(midiToFlat(home + 5))} descend sur ${name(minor ? midiToFlat(third) : midiToNote(third))}…`;
}

const KEY_SHAPES = [
  { name: 'Clé lune', color: '#5c9bd6', bow: '<path d="M30 10A13 13 0 1 0 30 34A10 10 0 1 1 30 10Z" />' },
  { name: 'Clé étoile', color: '#e0a02e', bow: '<path d="M22 7L26.2 16.6L36.6 17.5L28.7 24.4L31.1 34.6L22 29.1L12.9 34.6L15.3 24.4L7.4 17.5L17.8 16.6Z"/>' },
  { name: 'Clé cœur', color: '#dd6a8c', bow: '<path d="M22 35Q5 23 9 14Q14 6 22 15Q30 6 35 14Q39 23 22 35Z"/>' },
  { name: 'Clé trèfle', color: '#4fa878', bow: '<path d="M22 22m-3 10a7.5 7.5 0 1 1 -3 -12.5a7.5 7.5 0 1 1 12 0a7.5 7.5 0 1 1 -3 12.5Z"/>' },
];
const keySVG = ({ color, bow }) => `<svg viewBox="0 0 92 44" aria-hidden="true"><g fill="${color}" stroke="#4a3a66" stroke-width="2.6" stroke-linejoin="round"><path d="M34 18.500H86V34H79V27H73V32H66V25.500H34Z"/>${bow}</g></svg>`;

/** La porte de la salle de bal : deux battants, un visage. Elle s'ouvre un peu plus à chaque serrure. */
const DOOR = `<svg viewBox="0 0 220 176">
  <path d="M14 176V78Q14 6 110 6T206 78V176Z" fill="#8d82ab" stroke="#5a5078" stroke-width="3"/>
  <path d="M20 98H34M18 132H34M186 98H202M186 132H203M40 42L50 52M180 42L170 52M84 11L88 24M136 11L132 24" stroke="#5a5078" stroke-width="2.4" opacity=".55"/>
  <path d="M34 176V82Q34 24 110 24T186 82V176Z" fill="#ffe08a"/>
  <g class="bal-room"><circle cx="110" cy="66" r="34" fill="#fff6cf"/><path d="M34 150Q110 138 186 150V176H34Z" fill="#f2b45e"/><path d="M110 24V44M88 52Q110 66 132 52" fill="none" stroke="#c98a2c" stroke-width="3"/><g fill="#fff"><circle cx="88" cy="49" r="4"/><circle cx="110" cy="55" r="4"/><circle cx="132" cy="49" r="4"/></g><path d="M78 162Q75 118 90 118T102 162Q98 156 94 162Q90 156 86 162Q82 156 78 162Z" fill="#fff" stroke="#a3abd6" stroke-width="2" stroke-linejoin="round"/><g fill="#3b3355"><circle cx="86" cy="131" r="2.200"/><circle cx="94" cy="131" r="2.200"/></g><ellipse cx="90" cy="139" rx="2.200" ry="3" fill="#ff7d96"/><g fill="none" stroke="#8d8570" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"><path d="M130 138V151L123 157V164M130 151L138 156L141 163M130 142L120 146L113 140M130 142L140 137L144 130"/></g><g fill="none" stroke="#fffaf0" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"><path d="M130 138V151L123 157V164M130 151L138 156L141 163M130 142L120 146L113 140M130 142L140 137L144 130"/></g><circle cx="130" cy="129" r="9" fill="#fffaf0" stroke="#8d8570" stroke-width="1.500"/><g fill="#3b3355"><circle cx="127" cy="129" r="2.200"/><circle cx="133" cy="129" r="2.200"/></g><path d="M119 121Q130 124 141 121M123 121L122 109H138L137 121Z" fill="#5a4d92" stroke="#3d3363" stroke-width="2" stroke-linejoin="round"/></g>
  <g class="bal-leaf left"><path d="M34 176V82Q34 24 110 24V176Z" fill="#a8703f" stroke="#6d4322" stroke-width="3"/><path d="M59 40V176M84 28V176" stroke="#6d4322" stroke-width="2" opacity=".5"/><path d="M34 146H100M35 72H100" stroke="#5a5078" stroke-width="7" stroke-linecap="round"/><circle cx="76" cy="98" r="13" fill="#fff6e4" stroke="#6d4322" stroke-width="3"/><circle class="bal-eye" cx="79" cy="99" r="6" fill="#3b3355"/><path class="bal-cross" d="M61 82L88 87" stroke="#6d4322" stroke-width="5" stroke-linecap="round"/><path class="bal-soft" d="M62 84Q75 76 89 84" fill="none" stroke="#6d4322" stroke-width="5" stroke-linecap="round"/><path class="bal-cross" d="M110 128L103 121L96 129L89 122L83 128" fill="none" stroke="#3b3355" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path class="bal-soft" d="M110 134Q92 134 86 120" fill="none" stroke="#3b3355" stroke-width="4" stroke-linecap="round"/></g>
  <g class="bal-leaf right"><path d="M186 176V82Q186 24 110 24V176Z" fill="#b57a46" stroke="#6d4322" stroke-width="3"/><path d="M161 40V176M136 28V176" stroke="#6d4322" stroke-width="2" opacity=".5"/><path d="M186 146H120M185 72H120" stroke="#5a5078" stroke-width="7" stroke-linecap="round"/><circle cx="144" cy="98" r="13" fill="#fff6e4" stroke="#6d4322" stroke-width="3"/><circle class="bal-eye" cx="141" cy="99" r="6" fill="#3b3355"/><path class="bal-cross" d="M159 82L132 87" stroke="#6d4322" stroke-width="5" stroke-linecap="round"/><path class="bal-soft" d="M158 84Q145 76 131 84" fill="none" stroke="#6d4322" stroke-width="5" stroke-linecap="round"/><path class="bal-cross" d="M110 128L117 121L124 129L131 122L137 128" fill="none" stroke="#3b3355" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path class="bal-soft" d="M110 134Q128 134 134 120" fill="none" stroke="#3b3355" stroke-width="4" stroke-linecap="round"/></g>
</svg>`;

const GRIND = 1.5; // durée de l'accord tendu, en secondes
const REST = 2; // durée de l'accord d'arrivée

function balApaiser(api, spec, level) {
  const goal = spec.rounds ?? 4;
  let round = 0;
  let misses = 0;
  let lock = null;
  let keys = [];
  let picked = -1;
  let busy = true;

  const door = h('div', { class: 'bal-door', html: DOOR, 'aria-hidden': 'true' });
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const row = h('div', { class: 'bal-keys', role: 'group', 'aria-label': 'Les clés' });
  const turn = h('button', { class: 'btn big good', type: 'button', disabled: true, onclick: () => check() }, spec.turnLabel);
  const replay = h('button', { class: 'btn ghost', type: 'button', onclick: () => grind() }, spec.replayLabel);
  let calmDown = 0;

  function chord(midis, delay, dur) {
    for (const m of midis) playInstrument('orgue', m, { delay, dur, vel: 0.42 });
  }
  /** Joue l'accord qui grince, et la porte tremble. key : le jouer aussi dans la clé essayée. */
  function sound(key = null) {
    stopMusic();
    chord(lock.tense, 0, GRIND * 0.96);
    const top = lock.tense.at(-1);
    if (key) {
      chord(key.midis, GRIND, REST);
      // La voix de Soupir glisse de la note la plus haute de l'accord vers celle de la clé.
      playInstrument('spectre', top, { delay: 0, dur: GRIND, vel: 0.4 });
      playInstrument('spectre', key.midis.at(-1), { delay: GRIND, dur: REST, vel: 0.4 });
    } else playInstrument('spectre', top, { delay: 0, dur: GRIND, vel: 0.4 });
    clearTimeout(calmDown);
    animate(door, 'grinds');
    calmDown = api.later(() => door.classList.remove('grinds'), GRIND * 1000);
  }
  function grind() { if (!busy) sound(); }

  function choose(i) {
    if (busy) return;
    picked = i;
    keys.forEach((k, n) => { k.el.classList.toggle('picked', n === i); k.el.setAttribute('aria-pressed', String(n === i)); });
    turn.disabled = false;
    status.textContent = fr(spec.listen);
    sound(keys[i]);
    // Au clavier : un chiffre choisit la clé, puis Entrée la tourne. (Qui navigue avec Tab garde sa place.)
    if (!row.contains(document.activeElement)) turn.focus({ preventScroll: true });
  }

  function check() {
    if (busy || picked < 0) return;
    const key = keys[picked];
    if (key.kind === 'calme') {
      busy = true;
      round++;
      misses = 0;
      turn.disabled = true;
      key.el.classList.replace('picked', 'good');
      door.classList.add('calm');
      door.style.setProperty('--open', String(round / goal));
      status.textContent = fr(`${balLesson(lock)} ${spec.rested}`);
      api.progress(round, goal);
      api.good();
      api.later(() => (round >= goal ? api.done() : ask()), 3000);
      return;
    }
    misses++;
    key.el.classList.remove('picked');
    key.el.classList.add('bad');
    key.el.disabled = true;
    picked = -1;
    turn.disabled = true;
    api.bad(misses > 1 ? spec.help : spec.hints[key.kind]);
    if (misses > 1) keys.find((k) => k.kind === 'calme').el.classList.add('reveal');
  }

  function ask() {
    lock = balLock(level, round, { not: lock?.home });
    picked = -1;
    misses = 0;
    turn.disabled = true;
    door.classList.remove('calm');
    const mixed = shuffle(lock.keys);
    keys = mixed.map((k, i) => ({
      ...k,
      el: h('button', { class: 'answer bal-key', type: 'button', style: `--c:${KEY_SHAPES[i].color}`, 'aria-pressed': 'false', onclick: () => choose(i) },
        h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)),
        h('span', { class: 'bal-key-art', html: keySVG(KEY_SHAPES[i]) }),
        h('span', { class: 'answer-sub' }, KEY_SHAPES[i].name)),
    }));
    row.style.setProperty('--n', String(keys.length));
    row.replaceChildren(...keys.map((k) => k.el));
    status.textContent = fr(round ? spec.next : spec.ask);
    busy = false;
    grind();
  }

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card bal-stage' }, door, status, row, h('div', { class: 'ex-tools' }, replay, turn)));
  api.key(' ', grind);
  api.progress(0, goal);
  getCtx();
  api.later(ask, 500);
}

// ---------- Tenue ----------
const TOP_HAT = `<g stroke-linejoin="round"><path d="M27 36Q60 46 93 36Q95 31 88 30H32Q25 31 27 36Z" fill="#3d3363" stroke="#2a2347" stroke-width="2"/>
  <path d="M40 34L37 9Q60 2 83 9L80 34Q60 41 40 34Z" fill="#54478a" stroke="#2a2347" stroke-width="2"/>
  <path d="M39 26Q60 33 81 26L80 34Q60 41 40 34Z" fill="#e8628a" stroke="#2a2347" stroke-width="1.8"/>
  <path d="M37 9Q60 16 83 9Q60 2 37 9Z" fill="#7466b4" stroke="#2a2347" stroke-width="1.6"/>
  <path d="M46 15L47.500 24" stroke="#a99be0" stroke-width="3" stroke-linecap="round"/>
  <path d="M71 20.500L73.200 25.600L78.700 26.100L74.500 29.700L75.800 35.100L71 32.200L66.200 35.100L67.500 29.700L63.300 26.100L68.800 25.600Z" fill="#ffd84d" stroke="#b07c00" stroke-width="1.4"/></g>`;

registerKit({
  id: 'squelettes',
  strings: { balPizz: { seconds: 1.8, t60: 1.5, bright: 0.35 } },
  instruments: { os, orgue, spectre, contrebasse, glas, balPizz, balTremolo },
  // Mineur : naturel (en descendant) et harmonique (avec la sensible, qui « veut » monter).
  modes: { balNaturel: [0, 2, 3, 5, 7, 8, 10], balMineur: [0, 2, 3, 5, 7, 8, 11] },
  events: {
    balClac(level) { // des os qui s'entrechoquent, au loin
      const n = Math.round(between(2, 5));
      calls(level, Array.from({ length: n }, () => { const f = between(700, 1500); return [f, f * 0.96, 0.05]; }), { type: 'triangle', gain: 0.03, gap: between(0.04, 0.1) });
    },
    balGrince(level) { // une porte, quelque part
      const f = between(150, 210);
      calls(level, [[f, f * 1.5, 0.5], [f * 1.45, f * 1.1, 0.35]], { type: 'sawtooth', gain: 0.008, gap: 0.05 });
    },
    balVent(level) { calls(level, [[230, 330, 0.9], [330, 210, 1.2]], { gain: 0.022, gap: -0.05 }); },
    balGrillon(level) {
      const f = between(3900, 4500);
      calls(level, Array.from({ length: Math.round(between(3, 6)) }, () => [f, f * 1.01, 0.045]), { gain: 0.009, gap: 0.035 });
    },
    balTic(level) { calls(level, [[1900, 1500, 0.02]], { type: 'square', gain: 0.012 }); },
    balVerres(level) { // on trinque avec du jus de citrouille
      const f = between(2100, 2700);
      calls(level, [[f, f * 0.999, 0.4], [f * 1.19, f * 1.19, 0.5]], { gain: 0.012, gap: -0.33 });
    },
  },
  places: {
    balEscalier: { beds: (l) => bed(l, 'bandpass', 330, { Q: 1.1, gain: 0.08, lfo: 0.09, depth: 0.7 }), events: [['crackle', 0.6, 2], ['balGrince', 8, 15]] },
    balCrypte: { beds: (l) => bed(l, 'lowpass', 170, { Q: 1, gain: 0.12, lfo: 0.08, depth: 0.6 }), events: [['drop', 3, 7], ['balClac', 2.5, 6]] },
    balTribune: { beds: (l) => { bed(l, 'lowpass', 200, { gain: 0.09, lfo: 0.12 }); bed(l, 'bandpass', 800, { Q: 1.5, gain: 0.015, lfo: 0.2, depth: 0.8 }); }, events: [['balVent', 5, 10], ['balTic', 0.9, 1.3]] },
    balPotager: { beds: (l) => bed(l, 'bandpass', 480, { Q: 0.7, gain: 0.05, lfo: 0.15, depth: 0.7 }), events: [['balGrillon', 0.7, 2.2], ['owl', 6, 12]] },
    balPorte: { beds: (l) => bed(l, 'bandpass', 300, { Q: 1.6, gain: 0.09, lfo: 0.1, depth: 0.8 }), events: [['balGrince', 3.5, 8], ['balVent', 5, 11]] },
    balSalle: { beds: (l) => bed(l, 'lowpass', 320, { gain: 0.08, lfo: 0.4 }), events: [['balVerres', 1.8, 5], ['crackle', 0.8, 2.4], ['balClac', 6, 12]] },
  },
  accessory: { id: 'hautdeforme', name: 'Haut-de-forme de bal', coversEyes: true, svg: TOP_HAT },
  memory: {
    sounds: [
      { id: 'os', name: 'Xylophone d’os', unlock: ['squelettes', 'crypte'] },
      { id: 'spectre', name: 'Voix de fantôme', unlock: ['squelettes', 'porte'] },
    ],
    levels: [{ id: 'balMinuit', name: 'La gamme de minuit', desc: '8 notes de La mineur, avec Sol♯', midis: [57, 59, 60, 62, 64, 65, 68, 69], lights: 'first', color: '#c9617a', unlock: ['squelettes', 'orgue'] }],
  },
  challenges: { balApaiser },
  css: `
/* Xylophone d'os : du plus long au plus court */
.pads-os { align-items: center; }
.pads-os .pad { justify-content: center; }
.pads-os .pad-body {
  --bone: #fbf6e6; --k: clamp(6px, 1.7vw, 11px);
  height: calc(var(--len) * (1 - var(--i) * 0.07)); max-width: 46px; filter: drop-shadow(0 0 1px #8d8570) drop-shadow(0 2px 0 #b9ae92);
  background:
    radial-gradient(circle at 50% 50%, var(--c) 0 25%, transparent 27%) center / 44px 30px no-repeat,
    radial-gradient(circle, var(--bone) 0 68%, transparent 71%) 0 0 / 54% calc(var(--k) * 2) no-repeat,
    radial-gradient(circle, var(--bone) 0 68%, transparent 71%) 100% 0 / 54% calc(var(--k) * 2) no-repeat,
    radial-gradient(circle, var(--bone) 0 68%, transparent 71%) 0 100% / 54% calc(var(--k) * 2) no-repeat,
    radial-gradient(circle, var(--bone) 0 68%, transparent 71%) 100% 100% / 54% calc(var(--k) * 2) no-repeat,
    linear-gradient(var(--bone), var(--bone)) center / 58% calc(100% - var(--k) * 1.6) no-repeat;
}
/* Orgue : des tuyaux posés sur le même bois, chacun avec sa bouche */
.pads-orgue { align-items: flex-end; gap: clamp(2px, 0.8vw, 6px); }
.pads-orgue .pad { justify-content: flex-end; }
.pads-orgue .pad-body {
  height: calc(var(--len) * (1 - var(--i) * 0.075)); max-width: 48px; border-radius: 6px 6px 3px 3px; border: 2px solid #7b7f95; border-top-width: 5px; border-bottom: 12px solid #8a5a34;
  background:
    radial-gradient(ellipse at 50% 100%, #4a4458 0 60%, transparent 63%) 50% calc(100% - 20px) / 62% 13px no-repeat,
    linear-gradient(var(--c), var(--c)) 50% calc(100% - 6px) / 100% 7px no-repeat,
    linear-gradient(90deg, #a6abc0, #f4f6fc 40%, #b3b8cc 78%, #8f94ab);
}
/* Voix de fantôme : quatre petits draps qui chantent */
.pads-spectre .pad-body {
  height: calc(var(--len) * 0.72 - var(--i) * 9px); max-width: 72px; border-radius: 40px 40px 0 0;
  background:
    radial-gradient(circle, #3b3355 0 60%, transparent 66%) 30% 30% / 9px 11px no-repeat,
    radial-gradient(circle, #3b3355 0 60%, transparent 66%) 70% 30% / 9px 11px no-repeat,
    radial-gradient(circle, #ff7d96 0 60%, transparent 66%) 50% 46% / 12px 14px no-repeat,
    linear-gradient(transparent 62%, var(--c) 160%), #eef1ff;
  -webkit-mask: radial-gradient(circle at 50% 0, #000 0 9px, transparent 10px) 0 100% / 18px 10px repeat-x, linear-gradient(#000, #000) 0 0 / 100% calc(100% - 9px) no-repeat;
  mask: radial-gradient(circle at 50% 0, #000 0 9px, transparent 10px) 0 100% / 18px 10px repeat-x, linear-gradient(#000, #000) 0 0 / 100% calc(100% - 9px) no-repeat;
  box-shadow: inset 0 0 0 3px color-mix(in srgb, var(--c) 45%, white);
}
/* Contrebasse : de grosses cordes filées, de la plus grave à la plus aigüe */
.pads-balPizz { padding: 12px 14px; gap: 0; border-radius: 18px; background: linear-gradient(90deg, #4a3226, #6b4736 12%, #4a3226 88%, #3b281e); }
.pads-balPizz .pad { color: #fff6e4; }
.pads-balPizz .pad small { color: #e6cdb8; }
.pads-balPizz .pad-body { height: calc(var(--len) * 0.86); background: repeating-linear-gradient(0deg, rgb(0 0 0 / 0.28) 0 1px, transparent 1px 4px) center / calc(11px - var(--i) * 1.7px) 100% no-repeat, linear-gradient(90deg, #a89a90, #fff8ee 45%, #9c8d82) center / calc(11px - var(--i) * 1.7px) 100% no-repeat, radial-gradient(circle, var(--c) 0 62%, transparent 66%) 50% 80% / 22px 22px no-repeat; }
.pads-balPizz .pad.lit .pad-body { animation: balString 0.35s linear; }
@keyframes balString { 0%, 100% { transform: none; } 15%, 45%, 75% { transform: translateX(-2.5px); } 30%, 60%, 90% { transform: translateX(2.5px); } }
/* Défi : apaiser l'accord */
.bal-stage { gap: 12px; }
.bal-door { --open: 0; width: min(100%, 250px); }
.bal-door svg { display: block; width: 100%; height: auto; overflow: visible; }
.bal-door.grinds svg { animation: balShake 0.13s linear infinite; }
@keyframes balShake { 0%, 100% { transform: translateX(-2px) rotate(-0.4deg); } 50% { transform: translateX(2px) rotate(0.4deg); } }
.bal-leaf { transition: transform 1.1s cubic-bezier(.4, 0, .3, 1); transform: scaleX(calc(1 - var(--open) * 0.74)); }
.bal-leaf.left { transform-origin: 34px 0; }
.bal-leaf.right { transform-origin: 186px 0; }
.bal-room { opacity: calc(0.3 + var(--open) * 0.7); transition: opacity 1.1s; }
.bal-door .bal-soft, .bal-door.calm .bal-cross { opacity: 0; }
.bal-door.calm .bal-soft { opacity: 1; }
.bal-keys { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 12px; width: 100%; }
.bal-key { min-height: 96px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.bal-key-art { display: block; width: min(100%, 118px); }
.bal-key-art svg { display: block; width: 100%; height: auto; }
.bal-key.picked { background: color-mix(in srgb, var(--c) 34%, white); outline: 4px solid var(--ink); outline-offset: 2px; }
.bal-key:disabled { opacity: 0.6; }
@media (max-width: 520px) { .bal-keys { grid-template-columns: repeat(2, minmax(0, 1fr)); } .bal-door { width: 190px; } .bal-key { min-height: 84px; } }
@media (prefers-reduced-motion: reduce) { .bal-door.grinds svg, .pads-balPizz .pad.lit .pad-body { animation: none; } .bal-leaf, .bal-room { transition: none; } }`,
});
