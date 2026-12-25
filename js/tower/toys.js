// Les petits laboratoires de la tour : on ne lit pas seulement, on essaie.
// toy = { type, text, … } ; chaque fabrique reçoit (toy, api) et rend un élément. api : { later, onCleanup, secondary }.
import { playNote, stopMusic } from '../audio.js';
import { filter, gain, osc, playInstrument, voice } from '../instruments.js';
import { notePads } from '../adventures/challenges.js';
import { playScore } from '../adventures/score.js';
import { makeLoop } from '../rhythmLoop.js';
import { midiToNote, noteName, noteSubName } from '../music.js';
import { animate, fr, h, onTouch } from '../ui.js';
import { bassOf, deg, each, harmony, part, song, voicing } from './write.js';

const toggle = (label, on, fn, color = '#8f78f5') => {
  const b = h('button', { class: `btn small ${on ? 'on' : 'ghost'}`, type: 'button', style: `--c:${color}`, 'aria-pressed': String(on), onclick: () => { set(!on); fn(on); } }, label);
  function set(v) { on = v; b.classList.toggle('on', on); b.classList.toggle('ghost', !on); b.setAttribute('aria-pressed', String(on)); }
  return Object.assign(b, { set });
};

/** Des notes à toucher, avec ou sans bourdon. */
function pads(toy, api) {
  const p = notePads({ instrument: toy.instrument || 'piano', midis: toy.midis, flats: toy.flats, secondary: api.secondary });
  if (toy.midis.length > 9) p.el.classList.add('beaucoup');
  if (!toy.drone) return h('div', { class: 'labo' }, p.el);
  let again = 0;
  const hold = () => { playScore({ pulse: 1, parts: [], drone: [{ midis: toy.drone, to: 6, vel: 0.6 }] }); again = api.later(hold, 5800); };
  const b = toggle('Bourdon', false, (on) => { if (on) hold(); else { clearTimeout(again); stopMusic(); } }, '#a08a5a');
  return h('div', { class: 'labo' }, b, p.el);
}

const TEMPI = [[40, 'Largo', 'très large, très lent'], [60, 'Adagio', 'lent, posé'], [76, 'Andante', 'on marche tranquillement'], [108, 'Moderato', 'modéré'], [120, 'Allegro', 'vif, joyeux'], [168, 'Presto', 'très rapide']];
/** Le nom italien d'un tempo. */
export const tempoName = (bpm) => TEMPI.findLast(([from]) => bpm >= from) || TEMPI[0];

/** Un métronome à curseur : le nombre, le mot italien, les temps qui s'allument. */
function tempo(toy, api) {
  let bpm = toy.bpm || 80;
  const word = h('strong', { class: 'labo-mot' });
  const more = h('span', { class: 'muted' });
  const n = toy.beats || 4;
  const dots = Array.from({ length: n }, (_, i) => h('i', { class: i ? '' : 'fort' }));
  const loop = makeLoop({
    plan: () => ({ steps: n, pulse: 60 / bpm }),
    sound: (i, _, delay) => playInstrument('tambour', i ? 60 : 45, { delay, vel: 0.8, quiet: true }),
    tick: (i) => { dots.forEach((d, k) => d.classList.toggle('on', k === i)); animate(dots[i], 'bat'); },
    gap: () => go.set(false),
  });
  const slider = h('input', { type: 'range', min: '40', max: '200', step: '2', value: String(bpm), 'aria-label': 'Battements par minute', oninput: () => { bpm = Number(slider.value); draw(); } });
  function draw() { const [, name, mood] = tempoName(bpm); word.textContent = `${bpm} · ${name}`; more.textContent = fr(mood); }
  const go = toggle('▶ Lancer', false, (on) => { if (on) { stopMusic(); loop.start(); } else loop.stop(); });
  api.onCleanup(loop.stop);
  draw();
  return h('div', { class: 'labo' }, h('div', { class: 'labo-temps' }, dots), word, more, slider, go);
}

/**
 * Des boucles qu'on allume et qu'on éteint : elles restent ensemble, même si leurs longueurs sont différentes.
 * loops : [{ name, instrument, notes, vel }], notes en pas entiers ; pulse : durée d'un pas.
 */
function couches(toy, api) {
  const on = new Set(toy.start || [0]);
  const buttons = toy.loops.map((l, i) => toggle(l.name, on.has(i), (v) => (v ? on.add(i) : on.delete(i)), l.color || ['#8f78f5', '#ff8a4c', '#2fb98a', '#f2689a', '#3fa9e6', '#d9a400'][i % 6]));
  const loop = makeLoop({
    plan: () => ({ steps: toy.steps || 8, pulse: toy.pulse }),
    sound(i, lap, delay) {
      const g = lap.n * lap.steps + i;
      toy.loops.forEach((l, k) => {
        if (!on.has(k)) return;
        for (const n of l.notes) if (n.at === g % l.notes.beats) playInstrument(l.instrument, n.midi, { delay, dur: n.len * toy.pulse * 0.95, vel: (l.vel ?? 0.5) * (n.vel ?? 1), quiet: true });
      });
    },
    tick(i, lap) {
      const g = lap.n * lap.steps + i;
      toy.loops.forEach((l, k) => { if (on.has(k) && l.notes.some((n) => n.at === g % l.notes.beats)) animate(buttons[k], 'bat'); });
    },
    gap: () => go.set(false),
  });
  const go = toggle('▶ Faire tourner', false, (v) => { if (v) { stopMusic(); loop.start(); } else loop.stop(); }, '#2fc58a');
  api.onCleanup(loop.stop);
  return h('div', { class: 'labo' }, go, h('div', { class: 'ex-tools' }, buttons));
}

const FEEL = {
  '11': ['La joie, la fête', '🎉'], '10': ['La colère ou la course', '🌪️'],
  '01': ['La tendresse, le calme', '🌼'], '00': ['La tristesse, la nostalgie', '🌧️'],
};
/** La même mélodie, changée par quatre réglages. */
function humeur(toy, api) {
  const s = { vite: false, majeur: true, aigu: true, fort: false };
  const word = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  function build() {
    const scale = s.majeur ? 'majeur' : 'mineur';
    const tonic = s.aigu ? 72 : 55;
    const notes = each(deg(scale, tonic, '1 2 3:2 5 4 3:2 | 2 3 4:2 3 2 1:2'), (n) => (s.vite ? { len: n.len * 0.55 } : {}));
    return song(s.vite ? 0.17 : 0.46, [part('piano', notes, 'la mélodie', s.fort ? 0.95 : 0.4), harmony(s.majeur ? 'C Am G C' : 'Cm Ab Gm Cm', { len: 4, vel: s.fort ? 0.5 : 0.24, center: s.aigu ? 62 : 52, bass: s.aigu ? 43 : 31 })]);
  }
  function tell() { const [text, face] = FEEL[`${Number(s.vite)}${Number(s.majeur)}`]; word.textContent = fr(`${face} Beaucoup de gens y entendent : ${text.toLowerCase()}. Et toi ?`); }
  const pair = (key, yes, no) => {
    const b = h('button', { class: 'btn small ghost', type: 'button', onclick: () => { s[key] = !s[key]; b.textContent = s[key] ? yes : no; tell(); play(); } }, s[key] ? yes : no);
    return b;
  };
  const play = () => { stopMusic(); playScore(build()); };
  tell();
  return h('div', { class: 'labo' }, h('div', { class: 'ex-tools' }, pair('vite', '🐇 Vite', '🐢 Lent'), pair('majeur', '☀️ Majeur', '🌙 Mineur'), pair('aigu', '🐦 Aigu', '🐻 Grave'), pair('fort', '📣 Fort', '🤫 Doux')),
    word, h('button', { class: 'btn', type: 'button', onclick: play }, '▶ Réécouter'));
}

const DEGREES = [['C', 'I', 'Do', 'la maison', '#2fb98a'], ['Dm', 'ii', 'Ré m', 'en route', '#3fa9e6'], ['Em', 'iii', 'Mi m', 'tout près', '#2fb98a'], ['F', 'IV', 'Fa', 'en voyage', '#3fa9e6'], ['G', 'V', 'Sol', 'la tension', '#ff8a4c'], ['Am', 'vi', 'La m', 'la voisine', '#2fb98a'], ['Bdim', 'vii°', 'Si dim', 'la tension', '#ff8a4c']];
/** Les sept accords de Do majeur : on construit sa propre suite. */
function accords(toy, api) {
  let list = [];
  const trail = h('div', { class: 'labo-suite', 'aria-live': 'polite' });
  const strike = (symbol, delay) => { const v = voicing(symbol); v.forEach((m) => playNote(m, { delay, dur: 1.3, vel: 0.42, quiet: true })); playNote(bassOf(symbol), { delay, dur: 1.3, vel: 0.5, quiet: true }); };
  function draw() { trail.replaceChildren(...(list.length ? list.map((i) => h('span', { style: `--c:${DEGREES[i][4]}` }, DEGREES[i][1])) : [h('em', {}, 'Touche des accords : ta suite s’écrit ici.')])); again.disabled = !list.length; }
  const buttons = DEGREES.map(([symbol, roman, name, role, color], i) => h('button', { class: 'accord-carte', type: 'button', style: `--c:${color}`, ...onTouch(() => { strike(symbol); list = [...list, i].slice(-8); draw(); }) }, h('strong', {}, roman), h('span', {}, name), h('small', {}, role)));
  const again = h('button', { class: 'btn small', type: 'button', onclick: () => { stopMusic(); playScore(song(0.42, [harmony(list.map((i) => DEGREES[i][0]).join(' '), { len: 2 })])); } }, '▶ Jouer ma suite');
  const clear = h('button', { class: 'btn small ghost', type: 'button', onclick: () => { list = []; draw(); } }, 'Effacer');
  draw();
  return h('div', { class: 'labo' }, h('div', { class: 'accord-cartes' }, buttons), trail, h('div', { class: 'ex-tools' }, again, clear));
}

/** Respirer avec un son qui gonfle et se dégonfle : cinq secondes pour inspirer, cinq pour souffler. */
function souffle(toy, api) {
  const ball = h('div', { class: 'souffle-bulle' }, h('span', {}, 'Prêt ?'));
  let timers = [];
  const half = toy.seconds || 5;
  const swell = (midi, vel) => voice({ delay: 0, quiet: true }, half * 2 + 0.3, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + half);
    env.gain.linearRampToValueAtTime(0.0001, t0 + half * 2);
    const lp = filter(c, 'lowpass', 500);
    lp.frequency.setValueAtTime(260, t0);
    lp.frequency.linearRampToValueAtTime(1100, t0 + half);
    lp.frequency.linearRampToValueAtTime(260, t0 + half * 2);
    for (const cents of [-5, 5]) { const o = osc(c, 'triangle', 440 * 2 ** ((midi - 69) / 12)); o.detune.value = cents; o.connect(lp); add.source(o); }
    lp.connect(env);
    add.node(lp);
  });
  function cycle() {
    [48, 55, 62].forEach((m, i) => swell(m, [0.09, 0.06, 0.04][i]));
    ball.firstChild.textContent = 'Inspire…';
    ball.style.transitionDuration = `${half}s`;
    ball.classList.add('plein');
    timers.push(api.later(() => { ball.firstChild.textContent = 'Souffle…'; ball.classList.remove('plein'); }, half * 1000), api.later(cycle, half * 2000));
  }
  const go = toggle('▶ Respirer avec le son', false, (on) => {
    timers.splice(0).forEach(clearTimeout);
    stopMusic();
    if (on) cycle(); else { ball.classList.remove('plein'); ball.firstChild.textContent = 'Prêt ?'; }
  }, '#5ab8a0');
  return h('div', { class: 'labo' }, ball, go);
}

/** Fabriquer un timbre : chaque harmonique est un son simple, 2, 3, 4… fois plus rapide que le premier. */
function harmoniques(toy) {
  const base = toy.freq || 110;
  const on = new Set([1]);
  const tone = (ks, quiet = true) => voice({ quiet }, 1.9, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.5, t0 + 0.02);
    env.gain.setTargetAtTime(0.0001, t0 + 0.9, 0.25);
    for (const k of ks) { const o = osc(c, 'sine', base * k); const g = gain(c, 0.42 / k ** 0.6); o.connect(g).connect(env); add.source(o); add.node(g); }
  });
  const bars = Array.from({ length: 8 }, (_, i) => {
    const k = i + 1;
    const b = h('button', { class: `harmonique${on.has(k) ? ' on' : ''}`, type: 'button', style: `--k:${k}`, 'aria-pressed': String(on.has(k)), 'aria-label': `Harmonique ${k}`, ...onTouch(() => {
      if (on.has(k)) on.delete(k); else on.add(k);
      b.classList.toggle('on', on.has(k));
      b.setAttribute('aria-pressed', String(on.has(k)));
      tone([k]);
    }) }, h('i', {}), h('strong', {}, String(k)));
    return b;
  });
  return h('div', { class: 'labo' }, h('div', { class: 'harmoniques' }, bars), h('button', { class: 'btn', type: 'button', onclick: () => { stopMusic(); if (on.size) tone([...on]); } }, '▶ Écouter mon son'));
}

const WHEEL = [['Do', 'C'], ['Sol', 'G'], ['Ré', 'D'], ['La', 'A'], ['Mi', 'E'], ['Si', 'B'], ['Fa♯', 'F#'], ['Ré♭', 'Db'], ['La♭', 'Ab'], ['Mi♭', 'Eb'], ['Si♭', 'Bb'], ['Fa', 'F']];
export const signature = (i) => (i === 0 ? 'rien à la clé' : i <= 6 ? `${i} dièse${i > 1 ? 's' : ''}` : `${12 - i} bémol${12 - i > 1 ? 's' : ''}`);
/** Le cycle des quintes : on touche une tonalité, on l'entend, et on voit ses voisines. */
function roue(toy) {
  const word = h('p', { class: 'adv-ask', 'aria-live': 'polite' }, 'Touche une tonalité.');
  const keys = WHEEL.map(([name, symbol], i) => {
    const a = (i / 12) * 2 * Math.PI;
    return h('button', { class: 'roue-ton', type: 'button', style: `left:${(50 + 40 * Math.sin(a)).toFixed(1)}%;top:${(50 - 40 * Math.cos(a)).toFixed(1)}%`, ...onTouch(() => {
      keys.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('voisine', k === (i + 1) % 12 || k === (i + 11) % 12); });
      word.textContent = fr(`${name} majeur : ${signature(i)}. Ses voisines : ${WHEEL[(i + 11) % 12][0]} et ${WHEEL[(i + 1) % 12][0]}.`);
      stopMusic();
      playScore(song(0.4, [harmony(`${symbol}:2 ${WHEEL[(i + 11) % 12][1]}:2 ${WHEEL[(i + 1) % 12][1]}:2 ${symbol}:3`)]));
    }) }, name);
  });
  return h('div', { class: 'labo' }, h('div', { class: 'roue' }, keys), word);
}

/** Une gamme, sept maisons : la même mélodie dans chaque mode. */
function modes(toy) {
  const names = [['lydien', 'Lydien', '#ffb52e'], ['majeur', 'Ionien (majeur)', '#f79a3c'], ['mixolydien', 'Mixolydien', '#f0785a'], ['dorien', 'Dorien', '#d96a9c'], ['mineur', 'Éolien (mineur)', '#9a72d8'], ['phrygien', 'Phrygien', '#6a78d8'], ['locrien', 'Locrien', '#5a6a96']];
  const text = '1:2 2 3 4:2 5:2 | 7 6 5 4 3 2 1:3';
  const buttons = names.map(([id, name, color]) => h('button', { class: 'btn small', type: 'button', style: `--c:${color}`, onclick: () => {
    stopMusic();
    playScore(song(0.3, [part('harpe', deg(id, 62, text), 'la mélodie', 0.8)], { drone: [{ midis: [38, 50], vel: 0.55 }] }));
    buttons.forEach((b) => b.classList.remove('joue'));
    animate(buttons[names.findIndex((x) => x[0] === id)], 'joue');
  } }, name));
  return h('div', { class: 'labo' }, h('p', { class: 'muted labo-axe' }, h('span', {}, '☀️ plus clair'), h('span', {}, 'plus sombre 🌑')), h('div', { class: 'ex-tools' }, buttons));
}

/** Composer une boucle de huit temps sur les notes d'une gamme : une note par colonne. */
function grille(toy, api) {
  const midis = [...toy.midis].reverse();
  const tune = [...(toy.start || [0, null, 2, null, 4, null, 2, null])]; // la note de chaque colonne, comptée depuis le grave
  const cells = midis.map((_, r) => Array.from({ length: 8 }, (_, c) => h('button', { type: 'button', class: 'grille-case', 'aria-label': `${noteName(midiToNote(midis[r]))}, temps ${c + 1}`, ...onTouch(() => {
    const row = midis.length - 1 - r;
    tune[c] = tune[c] === row ? null : row;
    if (tune[c] !== null) playInstrument(toy.instrument, midis[r], { dur: 0.4, quiet: true });
    draw();
  }) })));
  const draw = () => cells.forEach((line, r) => line.forEach((b, c) => { const on = tune[c] === midis.length - 1 - r; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }));
  const loop = makeLoop({
    plan: () => ({ steps: 8, pulse: toy.pulse || 0.3 }),
    sound(i, _, delay) {
      if (i % 2 === 0) playInstrument('tambour', i ? 60 : 45, { delay, vel: 0.4, quiet: true });
      if (tune[i] !== null) playInstrument(toy.instrument, midis[midis.length - 1 - tune[i]], { delay, dur: (toy.pulse || 0.3) * 1.4, vel: 0.75, quiet: true });
    },
    tick: (i) => cells.forEach((line) => line.forEach((b, c) => b.classList.toggle('ici', c === i))),
    gap: () => go.set(false),
  });
  const go = toggle('▶ Faire tourner', false, (on) => { if (on) { stopMusic(); loop.start(); } else { loop.stop(); cells.flat().forEach((b) => b.classList.remove('ici')); } }, '#2fc58a');
  api.onCleanup(loop.stop);
  draw();
  return h('div', { class: 'labo' }, h('div', { class: 'grille-notes' }, cells.map((line, r) => [h('span', { class: 'grille-nom' }, noteName(midiToNote(midis[r])), h('small', {}, noteSubName(midiToNote(midis[r]), api.secondary) || '')), line])), h('div', { class: 'ex-tools' }, go, h('button', { class: 'btn small ghost', type: 'button', onclick: () => { tune.fill(null); draw(); } }, 'Effacer')));
}

/** Deux sons presque pareils : le curseur les écarte, et on entend le « ouaou-ouaou ». */
function battements(toy, api) {
  let gap = 3;
  let live = null;
  const word = h('strong', { class: 'labo-mot', 'aria-live': 'polite' });
  const tell = () => { word.textContent = gap ? `220 et ${220 + gap} hertz : ${gap} battement${gap > 1 ? 's' : ''} par seconde` : '220 et 220 hertz : parfaitement accordés'; };
  const slider = h('input', { type: 'range', min: '0', max: '12', step: '1', value: '3', 'aria-label': 'Écart entre les deux sons, en hertz', oninput: () => { gap = Number(slider.value); tell(); if (live) live.frequency.value = 220 + gap; } });
  let again = 0;
  const hold = () => {
    voice({ quiet: true }, 12, (c, t0, env, add) => {
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.3, t0 + 0.25);
      env.gain.setValueAtTime(0.3, t0 + 11.5);
      env.gain.linearRampToValueAtTime(0.0001, t0 + 11.95);
      const lp = filter(c, 'lowpass', 900);
      [220, 220 + gap].forEach((hz) => { const o = osc(c, 'triangle', hz); o.connect(lp); add.source(o); live = o; });
      lp.connect(env);
      add.node(lp);
    });
    again = api.later(hold, 11700);
  };
  const go = toggle('▶ Écouter les deux sons', false, (on) => { clearTimeout(again); stopMusic(); live = null; if (on) hold(); }, '#a08a5a');
  tell();
  return h('div', { class: 'labo' }, go, slider, word);
}

export const TOYS = { pads, tempo, couches, humeur, accords, souffle, harmoniques, roue, modes, grille, battements };
