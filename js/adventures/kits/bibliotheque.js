// Kit de l'aventure « La bibliothèque enchantée » : verres chantants, célesta, clavecin, boîte à musique et plume ;
// la gamme par tons ; le chapeau d'érudit ; deux défis inédits (les vers qui riment, les planètes qui tournent).
import { registerKit } from '../kit.js';
import { join, playScore, tune } from '../score.js';
import { bed, between, calls } from '../../ambience.js';
import { getCtx, stopMusic } from '../../audio.js';
import { filter, gain, noise, osc, playInstrument, plucked, voice } from '../../instruments.js';
import { freqOfMidi, midiToNote, STEP_COLORS } from '../../music.js';
import { animate, fr, h, shuffle } from '../../ui.js';

// ---------- Instruments ----------
/** Des sons purs qui s'éteignent chacun à sa vitesse : [multiple de la note, force, durée]. */
function ringing(c, t0, env, add, f, partials) {
  for (const [k, a, fall] of partials) {
    if (f * k > 15000) continue;
    const o = osc(c, 'sine', f * k);
    const g = gain(c, a);
    g.gain.setValueAtTime(a, t0);
    g.gain.setTargetAtTime(0, t0 + 0.004, fall);
    o.connect(g).connect(env);
    add.source(o);
    add.node(g);
  }
}

/** Petit choc sec à l'attaque : un marteau de feutre, une dent de métal. */
function tick(c, t0, env, add, freq, force, fall) {
  const n = noise(c);
  const band = filter(c, 'bandpass', freq, 1.2);
  const g = gain(c, 0);
  g.gain.setValueAtTime(force, t0);
  g.gain.exponentialRampToValueAtTime(0.0005, t0 + fall);
  n.connect(band).connect(g).connect(env);
  add.source(n);
  add.node(band, g);
}

/** Célesta : de petits marteaux de feutre sur des lames d'acier, posées sur des boîtes de bois. */
function celesta(midi, { dur = 0.8, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const length = Math.max(0.7, Math.min(2.2, dur + 0.9));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.4, t0 + 0.004);
    env.gain.setTargetAtTime(0, t0 + length - 0.3, 0.07);
    ringing(c, t0, env, add, f, [[1, 1, 0.75], [2, 0.09, 0.3], [4, 0.2, 0.11], [9.1, 0.05, 0.03]]);
    tick(c, t0, env, add, 1900, 0.35, 0.02);
  });
}

/** Verres chantants : un doigt mouillé tourne sur le bord. Le son s'ouvre doucement, puis ondule comme l'eau. */
function verre(midi, { dur = 0.9, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.18, dur);
  return voice(opts, dur + 0.75, (c, t0, env, add) => {
    const amp = vel * 0.27;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.055);
    env.gain.setTargetAtTime(amp * 0.85, t0 + 0.08, 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.13);
    const water = gain(c, 0.88);
    const wave = osc(c, 'sine', 4.3);
    const waveAmt = gain(c, 0.11);
    wave.connect(waveAmt).connect(water.gain);
    water.connect(env);
    add.source(wave);
    add.node(water, waveAmt);
    [[1, 1, -1.5], [1.0002, 0.35, 2.5], [2, 0.13, 0], [3, 0.05, 0]].forEach(([k, a, cents]) => {
      const o = osc(c, 'sine', f * k);
      o.detune.value = cents;
      const g = gain(c, a);
      o.connect(g).connect(water);
      add.source(o);
      add.node(g);
    });
    // Le cristal tinte un peu quand le doigt le touche.
    ringing(c, t0, env, add, f, [[2.76, 0.2, 0.07], [5.4, 0.08, 0.035]]);
  });
}

/** Clavecin : une plume pince la corde. Une deuxième corde, une octave plus haut, fait briller le son. */
const STRINGS = { clavecin: { seconds: 2, t60: 1.7, bright: 0.97 } };
let bigString = null;
let smallString = null;
function clavecin(midi, { vel = 0.75, ...opts } = {}) {
  bigString ||= plucked('clavecin', { level: 0.52, ring: 0.45, max: 2, body: () => ['peaking', 2300, 0.8] });
  smallString ||= plucked('clavecin', { level: 0.15, ring: 0.3, max: 1.5 });
  smallString(midi + 12, { ...opts, vel, quiet: true });
  return bigString(midi, { ...opts, vel });
}

/** Boîte à musique : une dent de métal accrochée par un picot du cylindre. */
function boite(midi, { dur = 0.6, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const length = Math.max(0.9, Math.min(2.4, dur + 1.1));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.42, t0);
    env.gain.setTargetAtTime(0, t0 + length - 0.3, 0.07);
    ringing(c, t0, env, add, f, [[1, 1, 0.5], [2, 0.16, 0.35], [3.01, 0.13, 0.16], [6.27, 0.16, 0.045], [10.2, 0.05, 0.02]]);
    tick(c, t0, env, add, 5200, 0.5, 0.012);
  });
}

/** Plume d'oie : elle gratte le papier. En dessous de 50, un grand trait ; au-dessus, une petite virgule. */
function plume(midi, { vel = 0.75, ...opts } = {}) {
  const long = midi < 50;
  const length = long ? 0.2 : 0.085;
  return voice(opts, length + 0.03, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * (long ? 1.5 : 1.15), t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0008, t0 + length);
    const paper = noise(c);
    const band = filter(c, 'bandpass', long ? 2100 : 3300, 1.1);
    band.frequency.setValueAtTime(long ? 3000 : 3600, t0);
    band.frequency.exponentialRampToValueAtTime(long ? 1500 : 2800, t0 + length);
    // Le grain du papier fait vibrer la pointe.
    const grain = gain(c, 0.65);
    const teeth = osc(c, 'triangle', long ? 92 : 130);
    const teethAmt = gain(c, 0.35);
    teeth.connect(teethAmt).connect(grain.gain);
    paper.connect(band).connect(grain).connect(env);
    add.source(paper, teeth);
    add.node(band, grain, teethAmt);
  });
}

// ---------- Bruits de la bibliothèque ----------
/** Un souffle de papier, de tissu ou de pinceau : du bruit filtré qui glisse d'une hauteur à une autre. */
function rustle(level, from, to, dur, force, { delay = 0, Q = 0.8 } = {}) {
  voice({ delay, quiet: true, kind: 'ambient' }, dur + 0.05, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(force * level.gain.value, t0 + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const n = noise(c);
    const f = filter(c, 'bandpass', from, Q);
    f.frequency.setValueAtTime(from, t0);
    f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    n.connect(f).connect(env);
    add.source(n);
    add.node(f);
  });
}
const events = {
  biblioPage(level) { rustle(level, 900, 3400, 0.34, 0.05); rustle(level, 2600, 700, 0.16, 0.035, { delay: 0.36 }); },
  biblioTic(level) { calls(level, [[2300, 1700, 0.014], [1800, 1300, 0.014], [2300, 1700, 0.014], [1800, 1300, 0.014]], { type: 'triangle', gain: 0.014, gap: 0.62 }); },
  biblioVerre(level) {
    const f = [2093, 2349, 2637, 3136][Math.floor(Math.random() * 4)];
    calls(level, [[f, f * 0.999, 0.7], [f * 1.335, f * 1.334, 0.6]], { gain: 0.012, gap: -0.5 });
  },
  biblioPinceau(level) { for (let i = 0; i < 3; i++) rustle(level, i % 2 ? 1300 : 700, i % 2 ? 700 : 1300, 0.24, 0.03, { delay: i * 0.27 }); },
  biblioAile(level) { for (let i = 0; i < 7; i++) rustle(level, 420, 260, 0.07, 0.07, { delay: i * 0.075 }); },
  biblioEtoile(level) {
    const f = between(2600, 3600);
    calls(level, [[f, f * 0.4, 0.6]], { gain: 0.007 });
  },
};
const places = {
  biblioPoemes: { beds: (l) => bed(l, 'lowpass', 230, { gain: 0.05, lfo: 0.09 }), events: [['scribble', 1.8, 5], ['biblioPage', 4, 9]] },
  biblioLabo: { beds: (l) => bed(l, 'lowpass', 300, { gain: 0.05, lfo: 0.3 }), events: [['bubble', 1, 3.2], ['biblioVerre', 3, 7]] },
  biblioAtelier: { beds: (l) => bed(l, 'bandpass', 2400, { Q: 0.4, gain: 0.012, lfo: 0.2, depth: 0.4 }), events: [['biblioPinceau', 1.8, 4.5], ['drip', 1.5, 4]] },
  biblioTheatre: { beds: (l) => bed(l, 'lowpass', 190, { gain: 0.08, lfo: 0.12 }), events: [['crackle', 0.7, 2.2], ['biblioAile', 4, 9]] },
  biblioCoupole: { beds: (l) => bed(l, 'bandpass', 380, { Q: 1.3, gain: 0.06, lfo: 0.07, depth: 0.8 }), events: [['biblioEtoile', 4, 9], ['chime', 6, 12]] },
  biblioSalon: { beds: (l) => bed(l, 'lowpass', 240, { gain: 0.05, lfo: 0.15 }), events: [['biblioTic', 5, 9], ['biblioPage', 2.5, 6], ['chime', 7, 13]] },
};

// ---------- Tenue : le chapeau d'érudit ----------
const HAT = '<g stroke-linejoin="round" stroke-linecap="round">'
  + '<path d="M31 41Q36 18 58 9Q78 1 98 11Q106 17 99 22Q90 15 80 18Q88 28 90 41Q60 26 31 41Z" fill="#6b4a9c" stroke="#432c69" stroke-width="2.2"/>'
  + '<path d="M80 18Q72 14 64 17" fill="none" stroke="#432c69" stroke-width="1.8"/>'
  + '<path d="M47 24L56 17L63 26L74 24" fill="none" stroke="#f6dfa0" stroke-width="1.2" opacity=".9"/>'
  + '<g fill="#fff3c4"><circle cx="47" cy="24" r="2"/><circle cx="56" cy="17" r="1.6"/><circle cx="63" cy="26" r="2.4"/><circle cx="74" cy="24" r="1.8"/></g>'
  + '<path d="M32 39Q60 24 89 39L91 45Q60 30 30 45Z" fill="#f0c14b" stroke="#a87400" stroke-width="1.6"/>'
  + '<path d="M16 48Q60 23 104 48Q107 56 96 54Q60 36 24 54Q13 56 16 48Z" fill="#7d5ab0" stroke="#432c69" stroke-width="2.2"/>'
  + '<path d="M100 21V29" stroke="#a87400" stroke-width="1.8"/><path d="M100 28l2.5 5 5.5 .8-4 3.9 .9 5.5-4.9-2.6-4.9 2.6 .9-5.5-4-3.9 5.5-.8Z" fill="#ffd84d" stroke="#a87400" stroke-width="1.5"/></g>';

// ---------- Défi inédit 1 : les vers qui riment ----------
/**
 * Écrit un poème en musique. `form` donne les rimes ('ABAB') ; `families` la fin de chaque rime, dans l'ordre A, B, C…
 * Tous les vers ont un début différent ; avec `trap`, deux vers commencent pareil mais ne riment pas.
 * @returns {Array<{letter:string, family:object, notes:Array}>}
 */
export function writePoem(families, form, { trap = false, rnd = Math.random } = {}) {
  const letters = [...new Set(form)];
  const pools = Object.fromEntries(letters.map((l, i) => {
    const [same, ...others] = families[i].starts;
    const mixed = [...others].sort(() => rnd() - 0.5);
    return [l, trap && i < 2 ? [same, ...mixed] : mixed];
  }));
  return [...form].map((letter) => {
    const family = families[letters.indexOf(letter)];
    return { letter, family, notes: join(tune(pools[letter].shift()), tune(family.end)) };
  });
}

/** La rime, dessinée : les dernières notes du vers, chacune à sa hauteur et de sa couleur. */
function rimeDots(notes) {
  const last = notes.slice(-3);
  return `<svg viewBox="0 0 54 34" aria-hidden="true">${last.map((n, i) => `<circle cx="${9 + i * 17}" cy="${29 - (Math.min(74, Math.max(60, n.midi)) - 60) * 1.65}" r="${n.len > 1 ? 6.5 : 5}" fill="${STEP_COLORS[midiToNote(n.midi).step]}" stroke="#fff" stroke-width="1.5"/>`).join('')}</svg>`;
}
const SCRIBBLES = [
  'M3 14q5 -11 9 0t9 0t9 0M38 14q4 -9 8 0t8 0M62 14q5 -12 10 0t10 0t9 0',
  'M3 14q4 -9 8 0t8 0M27 14q5 -12 10 0t10 0t9 0M64 14q4 -9 8 0t8 0t9 0',
  'M3 14q5 -11 9 0t9 0M29 14q4 -9 8 0M45 14q5 -12 10 0t10 0t9 0M82 14q4 -8 8 0',
];
const scribble = (i) => `<svg viewBox="0 0 94 22" aria-hidden="true"><path d="${SCRIBBLES[i % SCRIBBLES.length]}" fill="none" stroke="#6b5a86" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const FORM_NAMES = { AABB: 'Les rimes se suivent', ABAB: 'Les rimes se croisent', ABBA: 'La rime A serre la rime B dans ses bras' };

function rimes(api, spec, level) {
  const rounds = spec.rounds[level];
  const total = rounds.reduce((n, r) => n + r.form.length / 2, 0);
  const say = (notes, delay = 0) => playScore({ pulse: spec.pulse, parts: [{ instrument: spec.instrument, notes, vel: 0.8 }] }, { delay });
  let round = 0;
  let found = 0;

  function start() {
    const { form, trap } = rounds[round];
    const count = new Set(form).size;
    // La rime qui « rentre à la maison » termine toujours le poème.
    const families = [...shuffle(spec.families.slice(1)).slice(0, count - 1), spec.families[0]];
    const poem = writePoem(families, form, { trap });
    const verses = shuffle(poem);
    let first = null;
    let busy = false;
    let misses = 0;
    let glow = 0;
    const solved = new Set();
    const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' }, 'Touche un vers pour l’écouter, puis cherche celui qui finit pareil.');
    const cards = verses.map((v, i) => h('button', { class: 'answer biblio-vers', type: 'button', style: '--c:#c9a86a', 'aria-label': `Vers ${i + 1}`, onclick: () => tap(i) },
      h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)),
      h('span', { class: 'biblio-trait', html: scribble(i) }),
      h('span', { class: 'biblio-fin' }, '?')));

    function play(i) {
      stopMusic();
      clearTimeout(glow);
      cards.forEach((c, k) => c.classList.toggle('playing', k === i));
      const seconds = say(verses[i].notes);
      glow = api.later(() => cards[i].classList.remove('playing'), seconds * 1000);
      return seconds * 1000;
    }
    const showEnd = (i) => { cards[i].querySelector('.biblio-fin').innerHTML = rimeDots(verses[i].notes); };
    function tap(i) {
      if (busy || solved.has(i)) return;
      const ms = play(i);
      if (first === i) return;
      cards[i].classList.add('picked');
      if (first === null) {
        first = i;
        status.textContent = fr('Et maintenant, quel vers finit pareil ?');
        return;
      }
      const other = first;
      first = null;
      busy = true;
      api.later(() => judge(other, i), ms + 120);
    }
    function judge(a, b) {
      busy = false;
      cards.forEach((c) => c.classList.remove('picked'));
      if (verses[a].letter === verses[b].letter) {
        for (const i of [a, b]) {
          solved.add(i);
          showEnd(i);
          cards[i].style.setProperty('--c', verses[i].family.color);
          cards[i].classList.add('rime');
          cards[i].disabled = true;
        }
        misses = 0;
        found++;
        api.progress(found, total);
        api.good();
        status.textContent = fr(solved.size < verses.length ? 'Ces deux-là riment ! Encore une paire…' : 'Le poème est complet !');
        if (solved.size === verses.length) api.later(recite, 1300);
        return;
      }
      misses++;
      animate(cards[a], 'biblio-non');
      animate(cards[b], 'biblio-non');
      status.textContent = fr('Pas la même fin… On cherche encore ?');
      if (misses > 1) verses.forEach((_, i) => showEnd(i));
      api.bad(misses > 1 ? 'Je te montre la fin de chaque vers : cherche les mêmes couleurs !' : spec.hint);
    }

    /** Le poème remis en ordre : chaque vers porte la lettre de sa rime. */
    function recite() {
      const name = FORM_NAMES[form.slice(0, 4)] || '';
      const lines = poem.map((v, i) => h('div', { class: 'biblio-ligne', style: `--c:${v.family.color}` },
        h('b', {}, v.letter), h('span', { class: 'biblio-trait', html: scribble(i + 1) }), h('span', { class: 'biblio-fin', html: rimeDots(v.notes) })));
      let marks = [];
      function readPoem() {
        stopMusic();
        marks.forEach(clearTimeout);
        playScore(spec.recite(poem.map((v) => v.notes)));
        const each = poem[0].notes.beats * spec.pulse * 1000;
        marks = lines.map((_, i) => api.later(() => lines.forEach((l, k) => l.classList.toggle('now', k === i)), i * each + 30));
        marks.push(api.later(() => lines.forEach((l) => l.classList.remove('now')), lines.length * each));
      }
      const next = () => { round++; if (round < rounds.length) start(); else api.done(); };
      api.panel.replaceChildren(
        h('div', { class: 'ex-stage card' }, h('p', { class: 'adv-ask' }, `${name} : ${form.split('').join(' ')}`), h('div', { class: 'biblio-poeme' }, lines)),
        h('div', { class: 'ex-tools' },
          h('button', { class: 'btn ghost', type: 'button', onclick: readPoem }, '🔁 Réécouter le poème'),
          h('button', { class: 'btn big good', type: 'button', onclick: next }, round + 1 < rounds.length ? 'Un autre poème !' : 'Continuer')));
      api.key(' ', readPoem);
      api.key('Enter', next);
      readPoem();
    }

    api.panel.replaceChildren(h('div', { class: 'ex-stage card' }, status, h('div', { class: 'biblio-verses' }, cards)));
    api.key(' ', () => { if (first !== null && !busy) play(first); });
    api.key('Enter', null);
  }
  api.progress(0, total);
  start();
}

// ---------- Défi inédit 2 : le ciel mystère ----------
export const TURN = 12; // pulsations pour un tour de la planète la plus lente (divisible par 2, 3, 4 et 6)

/** Ce que chante une planète qui fait `laps` tours toutes les TURN pulsations, pendant `turns` grands tours. */
export function orbitNotes({ laps, song }, turns = 1) {
  const gap = TURN / laps;
  return Object.assign(Array.from({ length: laps * turns }, (_, k) => ({ midi: song[k % song.length], at: k * gap, len: gap })), { beats: TURN * turns });
}

const planetSVG = (p) => `<circle r="12" fill="${p.color}" stroke="${p.edge}" stroke-width="2"/>${p.art}<circle cx="-4" cy="-5" r="2.6" fill="#fff" opacity=".6"/>`;
const CX = 210;
const CY = 118;
const WIDE = 1.85; // les orbites sont vues un peu de côté
const skySVG = (planets) => `<svg viewBox="0 0 420 252" aria-hidden="true">
  <rect width="420" height="252" rx="20" fill="#2f2c63"/>
  <g fill="#fff6cf"><circle cx="30" cy="30" r="1.8"/><circle cx="84" cy="16" r="1.2"/><circle cx="350" cy="22" r="1.8"/><circle cx="396" cy="52" r="1.3"/><circle cx="22" cy="206" r="1.5"/><circle cx="76" cy="236" r="1.8"/><circle cx="340" cy="238" r="1.3"/><circle cx="400" cy="196" r="1.8"/><circle cx="136" cy="30" r="1.3"/><circle cx="286" cy="14" r="1.3"/></g>
  <path d="M${CX - 9} ${CY}L${CX - 26} 250H${CX + 26}L${CX + 9} ${CY}Z" fill="#ffe9a0" opacity=".3"/>
  ${planets.map((p) => `<ellipse cx="${CX}" cy="${CY}" rx="${p.orbit * WIDE}" ry="${p.orbit}" fill="none" stroke="#a9a5e6" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round" opacity=".7"/>`).join('')}
  <g transform="translate(${CX} ${CY})"><circle r="21" fill="#ffd84d" opacity=".3"/><path d="M0 -17L4.7 -6.5L16.2 -5.2L7.6 2.5L10 13.8L0 8L-10 13.8L-7.6 2.5L-16.2 -5.2L-4.7 -6.5Z" fill="#ffd84d" stroke="#d99a00" stroke-width="2" stroke-linejoin="round"/><path d="M-5 -1q1.5 -2 3 0M2 -1q1.5 -2 3 0M-2.5 3q2.5 2.5 5 0" fill="none" stroke="#7a5200" stroke-width="1.5" stroke-linecap="round"/></g>
  <g class="biblio-planetes">${planets.map((p) => `<g data-planet="${p.id}" hidden>${planetSVG(p)}</g>`).join('')}</g>
  <g class="biblio-nuages"><g fill="#d9d7f3"><ellipse cx="208" cy="114" rx="146" ry="74"/><circle cx="84" cy="80" r="30"/><circle cx="330" cy="86" r="30"/>${[[50, 60, 30], [92, 44, 34], [140, 56, 30], [60, 110, 34], [110, 104, 40], [46, 160, 34], [96, 168, 40], [150, 186, 40], [200, 206, 42], [252, 196, 40], [300, 176, 42], [350, 166, 36], [312, 116, 40], [362, 112, 36], [282, 52, 32], [330, 60, 36], [376, 62, 26], [160, 112, 34], [262, 112, 36], [236, 50, 30], [188, 50, 30], [210, 158, 40], [210, 104, 48]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <text x="210" y="126" text-anchor="middle" font-size="58" font-weight="800" fill="#7a74b8">?</text></g>
  ${planets.map((p) => `<ellipse class="biblio-anneau" data-ring="${p.id}" cx="${CX}" cy="${CY}" rx="${p.orbit * WIDE}" ry="${p.orbit}" fill="none" stroke="${p.color}" stroke-width="7"/>`).join('')}
</svg>`;

function orbites(api, spec, level) {
  const { planets: ids, sizes } = spec.levels[level];
  const planets = spec.planets.filter((p) => ids.includes(p.id));
  const chosen = new Set();
  let target = [];
  let last = '';
  let round = 0;
  let misses = 0;
  let locked = false;
  let mode = ''; // 'mystere' (le ciel à deviner), 'libre' (le ciel de l'enfant) ou '' (silence)
  let origin = 0; // début du grand tour en cours, sur l'horloge du son
  let pulse = 0; // prochaine pulsation à programmer
  let frame = 0;
  let gone = false;

  const sky = h('div', { class: 'biblio-ciel', html: skySVG(planets) });
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const at = (sel) => sky.querySelector(sel);
  const buttons = planets.map((p, i) => h('button', { class: 'answer biblio-planete', type: 'button', style: `--c:${p.color}`, 'aria-pressed': 'false', onclick: () => toggle(p) },
    h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)),
    h('span', { class: 'biblio-astre', html: `<svg viewBox="-21 -15 42 30" aria-hidden="true">${planetSVG(p)}</svg>` }),
    h('span', { class: 'answer-label' }, p.name),
    h('span', { class: 'answer-sub' }, `${p.laps} tour${p.laps > 1 ? 's' : ''}`)));
  const listenBtn = h('button', { class: 'btn ghost', type: 'button', onclick: () => listen() }, '🔭 Ciel mystère');
  const checkBtn = h('button', { class: 'btn good', type: 'button', onclick: () => check() }, 'C’est le même !');

  const singing = () => (mode === 'mystere' ? target : planets.filter((p) => chosen.has(p.id)));
  function flash(p, wait) {
    // Dans le ciel mystère, les orbites ne s'éclairent qu'après deux erreurs.
    if (mode === 'mystere' && misses < 2) return;
    // animate() de ui.js ne relance pas une animation sur un élément SVG : on passe par l'API du navigateur.
    api.later(() => { if (!gone) at(`[data-ring="${p.id}"]`).animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 550, easing: 'ease-out' }); }, wait * 1000);
  }
  /** Programme les notes un tout petit peu à l'avance : le rythme reste parfait, et une planète touchée chante aussitôt. */
  function tickOver() {
    if (gone) return;
    const now = getCtx().currentTime;
    while (mode && origin + pulse * spec.pulse < now + 0.14) {
      const wait = Math.max(0, origin + pulse * spec.pulse - now);
      for (const p of singing()) {
        const gap = TURN / p.laps;
        if (pulse % gap) continue;
        playInstrument(p.instrument, p.song[(pulse / gap) % p.song.length], { delay: Math.max(0, wait - 0.03), dur: Math.min(1.6, gap * spec.pulse), vel: p.vel, quiet: mode !== 'mystere' });
        flash(p, wait);
      }
      pulse++;
      if (mode === 'mystere' && pulse >= TURN * 2) { endMystery(); break; }
    }
    api.later(tickOver, 45);
  }
  function begin(next) {
    stopMusic();
    mode = next;
    origin = getCtx().currentTime + 0.12;
    pulse = 0;
    sky.classList.toggle('mystere', next === 'mystere');
    listenBtn.classList.toggle('on', next === 'mystere');
  }
  let ending = 0;
  function endMystery() {
    mode = '';
    ending = api.later(() => {
      begin('libre');
      status.textContent = fr(chosen.size ? 'Et ton ciel à toi ? Écoute s’il est pareil.' : 'À toi ! Allume les planètes que tu as entendues.');
    }, 260);
  }
  function listen() {
    if (locked) return;
    clearTimeout(ending);
    begin('mystere');
    status.textContent = fr('Écoute bien : quelles planètes chantent derrière les nuages ?');
  }
  function draw() {
    planets.forEach((p, i) => {
      const on = chosen.has(p.id);
      buttons[i].classList.toggle('on', on);
      buttons[i].setAttribute('aria-pressed', String(on));
      at(`[data-planet="${p.id}"]`).toggleAttribute('hidden', !on);
    });
    checkBtn.disabled = !chosen.size;
  }
  function toggle(p) {
    if (locked) return;
    if (chosen.has(p.id)) chosen.delete(p.id); else chosen.add(p.id);
    draw();
    if (mode !== 'libre') { clearTimeout(ending); begin('libre'); }
    status.textContent = fr('Est-ce le même ciel ? Compare autant de fois que tu veux !');
  }
  function check() {
    if (locked || !chosen.size) return;
    const extra = [...chosen].filter((id) => !target.some((p) => p.id === id)).length;
    const missing = target.filter((p) => !chosen.has(p.id)).length;
    if (!extra && !missing) {
      locked = true;
      round++;
      if (mode !== 'libre') begin('libre');
      status.textContent = fr('C’est exactement ce ciel ! ✨');
      api.progress(round, sizes.length);
      api.good();
      api.later(() => { if (round >= sizes.length) api.done(); else start(); }, 3400);
      return;
    }
    misses++;
    const twins = extra && missing && [...chosen].some((id) => target.some((p) => p.id !== id && p.instrument === spec.planets.find((x) => x.id === id).instrument));
    const clue = twins ? spec.twinHint : extra && missing ? 'Une planète n’est pas la bonne…' : extra ? 'Il y a une planète de trop dans ton ciel !' : 'Il manque une planète dans ton ciel !';
    api.bad(misses > 1 ? `${clue} Regarde : maintenant, les orbites s’allument à travers les nuages.` : `${clue} ${twins ? '' : spec.hint}`.trim());
    clearTimeout(ending);
    mode = '';
    api.later(listen, 1500);
  }
  function start() {
    const ready = () => shuffle(planets).slice(0, sizes[round]);
    do target = ready(); while (target.map((p) => p.id).sort().join() === last);
    last = target.map((p) => p.id).sort().join();
    chosen.clear();
    misses = 0;
    locked = false;
    draw();
    listen();
  }
  function turnSky() {
    if (gone) return;
    const t = mode ? (getCtx().currentTime - origin) / (TURN * spec.pulse) : 0;
    for (const p of planets) {
      // Départ devant l'étoile, dans la lumière ; puis chacune tourne à sa vitesse.
      const a = Math.PI / 2 - Math.max(0, t) * p.laps * Math.PI * 2;
      at(`[data-planet="${p.id}"]`).setAttribute('transform', `translate(${(CX + Math.cos(a) * p.orbit * WIDE).toFixed(1)} ${(CY + Math.sin(a) * p.orbit).toFixed(1)}) scale(${(0.92 + Math.sin(a) * 0.14).toFixed(3)})`);
    }
    frame = requestAnimationFrame(turnSky);
  }
  api.onCleanup(() => { gone = true; cancelAnimationFrame(frame); });
  // Au clavier, Entrée et Espace appuient sur le bouton choisi ; sinon elles valident ou font réécouter.
  const orFocused = (fn) => () => { const b = document.activeElement; if (b?.tagName === 'BUTTON' && api.panel.contains(b)) b.click(); else fn(); };
  api.key('Enter', orFocused(check));
  api.key(' ', orFocused(listen));

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card biblio-observatoire' }, status, sky, h('div', { class: 'biblio-planches', role: 'group', 'aria-label': 'Les planètes' }, buttons)),
    h('div', { class: 'ex-tools' }, listenBtn, checkBtn));
  api.progress(0, sizes.length);
  draw();
  turnSky();
  api.later(() => { start(); tickOver(); }, 500);
}

// ---------- Style ----------
const css = `
.pads-celesta .pad-body {
  height: calc(var(--len) * (.98 - var(--i) * .055)); border-radius: 12px; border: 2px solid color-mix(in srgb, var(--c) 60%, #3b3355);
  background: radial-gradient(circle at 50% 14px, #fff 0 4px, transparent 5px), radial-gradient(circle at 50% calc(100% - 14px), #fff 0 4px, transparent 5px),
    linear-gradient(100deg, color-mix(in srgb, var(--c) 55%, white), var(--c) 45%, color-mix(in srgb, var(--c) 82%, #3b3355));
}
.pads-verre { align-items: flex-end; }
.pads-verre .pad-body {
  height: calc(var(--len) * .74); border: 3px solid #b5d3e6; border-top-width: 2px; border-radius: 6px 6px 30px 30px / 6px 6px 38px 38px;
  background: linear-gradient(100deg, rgba(255, 255, 255, .75) 14%, transparent 15% 26%, rgba(255, 255, 255, .5) 27% 32%, transparent 33%),
    linear-gradient(to top, color-mix(in srgb, var(--c) 62%, white) calc(86% - var(--i) * 66% / var(--n)), #f4fbff 0);
}
.biblio-verses { display: grid; grid-template-columns: repeat(auto-fit, minmax(136px, 1fr)); gap: 12px; width: 100%; }
.biblio-vers { min-height: 92px; padding: 12px 8px 8px; gap: 4px; background: #fffaf0; }
.biblio-vers.picked { background: #ffeec2; border-color: #e0a02e; }
.biblio-vers.playing .biblio-trait svg { animation: biblio-ecrit .9s ease-in-out infinite; }
.biblio-vers.rime { background: color-mix(in srgb, var(--c) 24%, white); opacity: 1; }
.biblio-vers.biblio-non { animation: shake .4s; }
.biblio-trait { width: min(100%, 118px); line-height: 0; }
.biblio-trait svg { width: 100%; height: auto; }
.biblio-fin { height: 38px; min-width: 60px; display: grid; place-items: center; border-radius: 10px; background: rgba(255, 255, 255, .85); border: 2px dashed color-mix(in srgb, var(--c) 60%, white); font-weight: 800; color: #a48a5a; line-height: 1; }
.biblio-fin svg { height: 33px; width: auto; display: block; }
@keyframes biblio-ecrit { 50% { transform: translateY(-3px) scale(1.05); } }
.biblio-poeme { width: min(100%, 420px); padding: 14px 16px; border-radius: 8px 22px 22px 8px; background: #fffaf0; border: 3px solid #e4cc9c; border-left: 12px solid #a65a6b; display: flex; flex-direction: column; gap: 5px; }
.biblio-ligne { display: flex; align-items: center; gap: 12px; padding: 4px 8px; border-radius: 12px; }
.biblio-ligne b { flex: 0 0 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--c); color: #fff; font-size: 1.1rem; }
.biblio-ligne .biblio-trait { flex: 1; max-width: 170px; }
.biblio-ligne .biblio-fin { border-style: solid; margin-left: auto; }
.biblio-ligne.now { background: color-mix(in srgb, var(--c) 26%, white); }

.biblio-observatoire { padding: 14px; gap: 10px; }
.biblio-ciel { width: min(100%, 560px); line-height: 0; }
.biblio-ciel > svg { width: 100%; height: auto; }
.biblio-ciel [hidden] { display: none; }
.biblio-nuages { opacity: 0; transition: opacity .3s; }
.biblio-ciel.mystere .biblio-nuages { opacity: 1; }
.biblio-ciel.mystere .biblio-planetes { opacity: 0; }
.biblio-anneau { opacity: 0; }
.biblio-planches { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: clamp(5px, 1.2vw, 12px); width: min(100%, 620px); }
.biblio-planete { padding: 8px 2px 7px; min-height: 96px; gap: 0; }
.biblio-planete .biblio-astre { width: min(100%, 66px); line-height: 0; opacity: .55; filter: saturate(.5); }
.biblio-planete .biblio-astre svg { width: 100%; height: auto; }
.biblio-planete .answer-label { font-size: clamp(.82rem, 3.2vw, 1.1rem); }
.biblio-planete .answer-sub { font-size: .8rem; }
.biblio-planete .kbd { top: 5px; left: 6px; }
.biblio-planete.on { background: color-mix(in srgb, var(--c) 42%, white); border-color: color-mix(in srgb, var(--c) 70%, #3b3355); }
.biblio-planete.on .biblio-astre { opacity: 1; filter: none; }

/* La dernière étape se compose dans un livre ouvert : à droite, tout est écrit à l'envers. */
[data-step="bibliotheque/musique"] .slots.stepped {
  align-items: stretch; gap: 6px; padding: 14px 10px; border: 7px solid #a6485f; border-radius: 16px;
  background: linear-gradient(90deg, #fffaf0 44%, #ecd6ab 49.2%, #b98a5c 49.8% 50.2%, #ecd6ab 50.8%, #fffaf0 56%);
}
[data-step="bibliotheque/musique"] .slots.stepped .slot { min-height: 112px; border-radius: 12px; background: rgba(255, 255, 255, .7); }
[data-step="bibliotheque/musique"] .slots.stepped .slot.full { background: color-mix(in srgb, var(--c) 26%, white); }
[data-step="bibliotheque/musique"] .slots.stepped .slot:nth-child(3) { margin-right: 8px; }
[data-step="bibliotheque/musique"] .slots.stepped .slot:nth-child(4) { margin-left: 8px; }
[data-step="bibliotheque/musique"] .slot.repeat { opacity: .85; }
[data-step="bibliotheque/musique"] .slot.repeat strong { transform: scaleX(-1); }
[data-step="bibliotheque/musique"] .slots.stepped .slot.repeat small { font-size: 0; }
[data-step="bibliotheque/musique"] .slot.repeat small::after { content: 'à l’envers'; font-size: .78rem; }
@media (max-width: 520px) {
  .biblio-observatoire { padding: 10px; }
  .biblio-observatoire + .ex-tools { flex-wrap: nowrap; gap: 8px; }
  .biblio-observatoire + .ex-tools .btn { padding-inline: 14px; white-space: nowrap; }
  [data-step="bibliotheque/musique"] .slots.stepped { gap: 2px; padding: 8px 3px; border-width: 4px; }
  [data-step="bibliotheque/musique"] .slots.stepped .slot { padding: 4px 0; min-height: 96px; }
  [data-step="bibliotheque/musique"] .slots.stepped .slot:nth-child(3) { margin-right: 4px; }
  [data-step="bibliotheque/musique"] .slots.stepped .slot:nth-child(4) { margin-left: 4px; }
  [data-step="bibliotheque/musique"] .slots.stepped .slot strong { font-size: .72rem; }
  [data-step="bibliotheque/musique"] .slots.stepped .slot small { font-size: .6rem; }
  [data-step="bibliotheque/musique"] .slot.repeat small::after { content: '⟵'; font-size: .95rem; }
}
`;

registerKit({
  id: 'bibliotheque',
  strings: STRINGS,
  instruments: { celesta, verre, clavecin, boite, plume },
  modes: { biblioTons: [0, 2, 4, 6, 8, 10], biblioMineur: [0, 2, 3, 5, 7, 8, 11] },
  events, places,
  accessory: { id: 'chapeauErudit', name: 'Chapeau d’érudit', svg: HAT, coversEyes: true },
  memory: {
    sounds: [
      { id: 'verre', name: 'Verres chantants', unlock: ['bibliotheque', 'science'] },
      { id: 'celesta', name: 'Célesta', unlock: ['bibliotheque', 'art'] },
    ],
    levels: [{ id: 'biblioTons', name: 'La gamme par tons', desc: '6 notes, toutes à la même distance', midis: [60, 62, 64, 66, 68, 70], lights: 'first', color: '#e0709a', unlock: ['bibliotheque', 'art'] }],
  },
  challenges: { biblioRimes: rimes, biblioOrbites: orbites },
  css,
});
