// Types de défis disponibles pour les étapes d'aventure. Chaque défi reçoit :
//   api   : { panel, say, mood, good, bad, progress, done, key, later, onCleanup, profile, secondary, color, state }
//   spec  : la description écrite dans le fichier de l'aventure
//   level : 0 (débutant), 1 ou 2, d'après le niveau de l'enfant dans l'exercice proche (spec.skill)
// Règle commune : on ne perd jamais. Une erreur donne un indice, puis on réessaie.
import { CATEGORIES } from '../exercises/index.js';
import { getTrack, recordPractice } from '../adaptive.js';
import { setInstrument, stopMusic } from '../audio.js';
import { INSTRUMENTS, playInstrument } from '../instruments.js';
import { midiToFlat, midiToNote, noteName, noteSubName, STEP_COLORS } from '../music.js';
import { animate, answerButton, confetti, fr, h, onTouch, shuffle } from '../ui.js';
import { restsOf, shortPhrase } from '../melody.js';
import { beatCells, keyHint, rhythmGame, rhythmKeys, tapPad, tapPair } from '../rhythmLoop.js';
import { playScore } from './score.js';

const spell = (midi, flats) => (flats ? midiToFlat(midi) : midiToNote(midi));

/**
 * Rangée de notes à toucher : tuyaux de flûte, cordes de lyre ou de harpe, manche de luth, touches.
 * flats : écrire les notes altérées avec des bémols (Ré♭ plutôt que Do♯).
 */
export function notePads({ instrument, midis, secondary, flats = false, onPress }) {
  const el = h('div', { class: `pads pads-${instrument}` });
  const buttons = midis.map((midi, i) => {
    const n = spell(midi, flats);
    // --w : largeur d'une case du manche, d'autant plus large que l'écart avec la note d'avant est grand.
    const gap = i ? midi - midis[i - 1] : 2;
    const b = h('button', {
      class: 'pad', type: 'button', style: `--c:${STEP_COLORS[n.step]};--i:${i};--n:${midis.length};--w:${1 + (Math.min(gap, 4) - 1) * 0.4}`,
      ...onTouch(play),
    }, h('span', { class: 'pad-body', 'aria-hidden': 'true' }), h('strong', {}, noteName(n)), h('small', {}, noteSubName(n, secondary)));
    function play() { playInstrument(instrument, midi, { dur: 0.5, quiet: true }); flash(i); onPress?.(midi, i); }
    el.append(b);
    return b;
  });
  function flash(i) { animate(buttons[i], 'lit'); }
  return { el, buttons, flash };
}

/** Écouter et choisir la bonne réponse. */
function quiz(api, spec, level) {
  const goal = spec.goal ?? 4;
  const choices = spec.choices(level);
  let won = 0;
  let lastAnswers = [];

  function ask() {
    let q;
    // Pas trois fois de suite la même réponse.
    do q = spec.question(level); while (choices.length > 1 && lastAnswers.length === 2 && lastAnswers.every((a) => a === q.answer));
    lastAnswers = [...lastAnswers, q.answer].slice(-2);
    let solved = false;
    const orb = h('button', { class: 'listen-orb', type: 'button', 'aria-label': 'Réécouter', onclick: () => play() }, spec.icon ? h('span', { html: spec.icon }) : spec.emoji || '♪');
    let glow = 0;
    function play(score = q.score) {
      stopMusic();
      const seconds = playScore(score);
      orb.classList.toggle('playing', score === q.score);
      clearTimeout(glow);
      glow = api.later(() => orb.classList.remove('playing'), seconds * 1000);
    }
    const buttons = choices.map((c, i) => answerButton({
      label: c.label, sub: c.sub, color: c.color, index: i,
      onClick: () => {
        if (solved) return;
        if (c.id === q.answer) {
          solved = true;
          buttons[i].classList.add('good');
          won++;
          api.progress(won, goal);
          api.good();
          api.later(() => (won >= goal ? api.done() : ask()), 1500);
        } else {
          buttons[i].classList.add('bad');
          buttons[i].disabled = true;
          api.bad(q.hint || spec.hint);
          api.later(() => { if (!solved) play(); }, 900);
        }
      },
    }));
    api.panel.replaceChildren(
      h('div', { class: 'ex-stage card' }, orb, h('p', { class: 'adv-ask' }, spec.ask)),
      h('div', { class: 'ex-tools' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => play() }, '🔁 Réécouter'),
        (spec.compare?.(level) || []).map((t) => h('button', { class: 'btn ghost small', type: 'button', onclick: () => play(t.score) }, t.label))),
      h('div', { class: 'ex-answers wide' }, buttons));
    api.key(' ', () => play());
    api.later(() => play(), 500);
  }
  api.progress(0, goal);
  ask();
}

/** Reprend un exercice de l'appli (à son niveau), joué avec l'instrument de l'aventure. */
function exercise(api, spec) {
  const cat = CATEGORIES.find((c) => c.id === spec.category);
  const track = getTrack(api.profile, cat.id);
  const goal = spec.goal ?? 5;
  const recent = [];
  let won = 0;
  let cleanups = [];
  const clean = () => cleanups.splice(0).forEach((fn) => fn());
  setInstrument(INSTRUMENTS[spec.instrument] || null);
  api.onCleanup(() => { clean(); setInstrument(null); });

  function ask() {
    clean();
    stopMusic();
    let answered = false;
    let auto = 0;
    api.key('Enter', null);
    const stage = h('div', { class: 'ex-stage card' });
    const tools = h('div', { class: 'ex-tools' });
    const answers = h('div', { class: 'ex-answers' });
    const footer = h('div', { class: 'ex-footer' });
    api.panel.replaceChildren(stage, tools, answers, footer);
    const level = cat.levels[track.level];
    const q = cat.makeQuestion(level, track, recent);
    api.mood();
    api.say(typeof cat.ask === 'function' ? cat.ask(q, level) : cat.ask);
    recent.push(q.key);
    if (recent.length > 6) recent.shift();
    const next = () => { clearTimeout(auto); if (won >= goal) api.done(); else ask(); };
    cat.present(q, {
      stage, tools, answers, footer, level, levelIndex: track.level, profile: api.profile, secondary: api.secondary,
      isAnswered: () => answered,
      stay: () => clearTimeout(auto),
      onCleanup: (fn) => cleanups.push(fn),
      key: api.key, mood: api.mood, say: api.say,
      answer(correct) {
        if (answered) return;
        answered = true;
        answers.classList.add('answers-locked');
        recordPractice(track, q.key, correct); // compte dans les progrès, sans changer le niveau
        if (correct) { won++; api.progress(won, goal); api.good(spec.praise); } else api.bad(spec.hint);
        footer.replaceChildren(h('button', { class: 'btn big', type: 'button', onclick: next }, won >= goal ? 'Continuer' : 'Question suivante'));
        api.key('Enter', next);
        if (correct) auto = api.later(next, 1600);
      },
    });
  }
  api.progress(0, goal);
  ask();
}

const REST = '<svg viewBox="0 0 16 28" aria-hidden="true"><path d="M5 2L12 10.5C8.5 13.5 9 16 13 20C8.5 18.5 6.5 20.5 10 26C3.5 23 2.5 17.5 8 17.5L3.5 12.5C7 9.5 7.5 6.5 5 2Z" fill="currentColor"/></svg>';

/**
 * Le cœur des jeux d'écho et de mémoire : jouer une phrase, puis attendre qu'on la rejoue sur les pads.
 * Une phrase vient de js/melody.js : [{ midi, at, len, bar }], en croches ; ses silences s'entendent et se voient.
 * lights : 'first' (seule la première note s'allume pendant l'écoute) ou 'all' (toutes).
 * unit : durée d'une croche (secondes), selon le nombre de notes.
 * onRight / onWrong : phrase rejouée en entier, ou mauvaise note.
 */
export function phraseGame({ instrument, midis, secondary, flats = false, later, lights = 'first', unit = () => 0.27, onRight, onWrong }) {
  let phrase = [];
  let pos = 0;
  let listening = false;
  let timers = []; // réécouter au milieu d'une phrase repart proprement du début
  const pads = notePads({ instrument, midis, secondary, flats, onPress: press });
  const trail = h('div', { class: 'echo-trail', 'aria-hidden': 'true' });
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });

  function drawTrail() {
    const rests = restsOf(phrase);
    trail.replaceChildren(...phrase.flatMap((n, i) => [
      i && n.bar !== phrase[i - 1].bar ? h('i', { class: 'barre' }) : null,
      h('span', { class: i < pos ? 'on' : '', style: `--c:${STEP_COLORS[spell(n.midi, flats).step]}` }),
      ...rests.filter((r) => r.after === i).map(() => h('i', { class: 'silence', html: REST })),
    ]).filter(Boolean));
    trail.classList.toggle('longue', phrase.length > 14);
  }
  function stop() {
    timers.splice(0).forEach(clearTimeout);
    listening = false;
  }
  function play(help = false) {
    stopMusic();
    stop();
    pos = 0;
    drawTrail();
    status.textContent = 'Écoute bien…';
    const step = unit(phrase.length) * (help ? 1.35 : 1);
    phrase.forEach(({ midi, at, len }, i) => {
      playInstrument(instrument, midi, { delay: 0.2 + at * step, dur: Math.max(0.24, len * step * 0.88) });
      if (help || lights === 'all' || i === 0) timers.push(later(() => pads.flash(midis.indexOf(midi)), (0.23 + at * step) * 1000));
    });
    const end = phrase.at(-1);
    timers.push(later(() => { listening = true; status.textContent = fr('À toi !'); }, (0.2 + (end.at + end.len) * step) * 1000));
  }
  function press(m) {
    if (!listening) return;
    if (m === phrase[pos].midi) {
      pos++;
      drawTrail();
      if (pos < phrase.length) return;
      listening = false;
      status.textContent = '✨';
      onRight();
    } else {
      listening = false;
      status.textContent = 'On réécoute…';
      onWrong();
    }
  }
  return {
    pads, trail, status, stop,
    start(next) { phrase = next; play(); },
    /** Réécouter, sauf si la phrase vient d'être réussie. */
    replay(help = false) { if (pos < phrase.length) play(help); },
    again(help, ms) { timers.push(later(() => play(help), ms)); },
  };
}

const tuneOf = (phrase) => phrase.map((n) => n.midi).join();

/** Écho : réécouter une petite phrase et la rejouer. */
function echo(api, spec, level) {
  const midis = spec.pads[level];
  const lengths = spec.lengths[level];
  let round = 0;
  let misses = 0;
  let last = '';
  const game = phraseGame({
    instrument: spec.instrument, midis, flats: spec.flats, secondary: api.secondary, later: api.later,
    onRight() {
      round++;
      misses = 0;
      api.progress(round, lengths.length);
      api.good();
      api.later(() => (round >= lengths.length ? api.done() : start()), 1500);
    },
    // Première note toujours montrée ; les autres seulement quand on a besoin d'aide.
    onWrong() {
      misses++;
      api.bad(misses > 1 ? 'Regarde les notes qui s’allument, puis rejoue-les.' : spec.hint);
      game.again(misses > 1, 1300);
    },
  });
  function start() {
    let next;
    do next = shortPhrase(midis, lengths[round]); while (tuneOf(next) === last);
    last = tuneOf(next);
    game.start(next);
  }
  const replay = () => game.replay(misses > 1);
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, game.status, game.trail, game.pads.el),
    h('div', { class: 'ex-tools' }, h('button', { class: 'btn ghost', type: 'button', onclick: replay }, '🔁 Réécouter')));
  api.key(' ', replay);
  api.progress(0, lengths.length);
  api.later(start, 600);
}

/** Ligne de signes au hasard : pas deux fois le même de suite, et au moins un animal (il montre le sens de lecture). */
export function signLine(signs, length, rnd = Math.random) {
  const line = [];
  while (line.length < length) {
    const s = signs[Math.floor(rnd() * signs.length)];
    if (s !== line.at(-1)) line.push(s);
  }
  if (!line.some((s) => s.animal)) {
    const i = Math.floor(rnd() * length);
    const fits = signs.filter((s) => s.animal && s !== line[i - 1] && s !== line[i + 1]);
    line[i] = fits[Math.floor(rnd() * fits.length)];
  }
  return line;
}

/** Signes : déchiffrer une ligne de dessins avec la tablette du code, et jouer la mélodie cachée. */
function signs(api, spec, level) {
  const known = spec.signs.slice(0, spec.count[level]);
  const midis = known.map((s) => s.midi).sort((a, b) => a - b);
  const { lengths, reversed } = spec.lines[level];
  let round = 0;
  let line = [];
  let cells = [];
  let pos = 0;
  let misses = 0;
  let busy = true;

  const pads = notePads({ instrument: spec.instrument, midis, secondary: api.secondary, onPress: press });
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const arrow = h('div', { class: 'sign-arrow', 'aria-hidden': 'true' });
  const row = h('div', { class: 'sign-line' });
  const chips = known.map((s) => {
    const n = midiToNote(s.midi);
    return h('div', { class: 'sign-chip', style: `--c:${STEP_COLORS[n.step]}`, title: s.name }, h('span', { class: 'sign', html: s.svg }), h('strong', {}, noteName(n)), h('small', {}, noteSubName(n, api.secondary)));
  });
  const back = () => reversed[round];

  function showWay() { arrow.textContent = back() ? '⬅ on lit par ici' : 'on lit par ici ➡'; }
  function mark(i) { cells.forEach((c, k) => { c.classList.toggle('on', k < pos); c.classList.toggle('now', k === i); }); }
  function start() {
    line = signLine(known, lengths[round]);
    cells = line.map((s) => h('span', { class: 'sign', html: s.svg, title: s.name }));
    // Quand on lit de droite à gauche, toute la ligne se retourne, dessins compris.
    row.className = `sign-line${back() ? ' back' : ''}`;
    row.replaceChildren(...cells);
    pos = 0;
    misses = 0;
    busy = false;
    arrow.textContent = '';
    if (round === 0) showWay();
    status.textContent = fr(round === 0 ? 'Cherche chaque signe sur la tablette, puis joue sa note.' : 'De quel côté regardent les animaux ? C’est là qu’on commence !');
  }
  function press(m) {
    if (busy) return;
    if (m === line[pos].midi) {
      pos++;
      misses = 0;
      mark(-1);
      if (pos === line.length) solved();
      return;
    }
    misses++;
    const wrongWay = pos === 0 && m === line.at(-1).midi;
    api.bad(wrongWay ? 'Regarde les animaux : on commence du côté où ils regardent.' : misses > 1 ? 'Je t’aide : cherche le signe entouré sur la tablette.' : spec.hint);
    if (wrongWay || misses > 1) showWay();
    if (misses > 1) {
      mark(pos);
      animate(chips[known.indexOf(line[pos])], 'pop-in');
    }
  }
  function solved() {
    busy = true;
    round++;
    status.textContent = fr('Écoute la mélodie que tu as déchiffrée !');
    api.progress(round, lengths.length);
    api.good();
    const step = 0.42;
    line.forEach((s, i) => {
      playInstrument(spec.instrument, s.midi, { delay: 0.7 + i * step, dur: step });
      api.later(() => { mark(i); pads.flash(midis.indexOf(s.midi)); }, (0.73 + i * step) * 1000);
    });
    api.later(() => (round >= lengths.length ? api.done() : start()), (0.7 + line.length * step) * 1000 + 900);
  }

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, h('div', { class: 'sign-stone' }, arrow, row),
      h('div', { class: 'sign-code', role: 'group', 'aria-label': 'La tablette du code' }, chips), pads.el));
  api.progress(0, lengths.length);
  start();
}

/**
 * Compare des coups tapés à un rythme attendu (secondes).
 * Le décalage commun (retard du son ou du doigt) est retiré : on juge la régularité, pas le matériel.
 * @returns {{ok:boolean, matched:number, extra:number}}
 */
export function judgeTaps(expected, taps, tolerance = 0.13) {
  if (!taps.length) return { ok: false, matched: 0, extra: 0 };
  const nearest = (t) => expected.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
  let best = { matched: -1, extra: 0 };
  // Plusieurs décalages possibles : on garde celui qui explique le mieux les coups.
  const offsets = new Set([0, ...taps.map((t) => t - nearest(t)), taps[0] - expected[0]]);
  for (const off of offsets) {
    if (off < -0.12 || off > 0.35) continue;
    const free = taps.map((t) => t - off);
    let matched = 0;
    for (const e of expected) {
      let k = -1;
      free.forEach((t, i) => { if (Math.abs(t - e) <= tolerance && (k < 0 || Math.abs(t - e) < Math.abs(free[k] - e))) k = i; });
      if (k >= 0) { matched++; free.splice(k, 1); }
    }
    if (matched > best.matched) best = { matched, extra: free.length };
  }
  const missed = expected.length - best.matched;
  return { ...best, ok: best.matched > 0 && missed + best.extra <= (expected.length >= 6 ? 1 : 0) };
}

/**
 * Rythme sur un gros bouton : l'exemple, puis la mesure tourne en boucle et l'enfant joue quand il veut (voir rhythmLoop.js).
 *   spec.patterns[level] : [{ name, hits: 'X-xX-x' }] (X accent, x coup léger, - silence) ; spec.draw : combien on en tire
 *   spec.pulse[level] : secondes par pas ; spec.need : tours réussis pour gagner un rythme (2)
 *   spec.ear : le rythme ne se voit pas ; spec.ghost[level] : tours où le tambour se tait, et où l'on continue tout seul
 */
function rhythm(api, spec, level) {
  const patterns = shuffle(spec.patterns[level]).slice(0, spec.draw);
  const group = spec.group ?? 3;
  const long = patterns.some((x) => x.hits.length > 8);
  let round = 0;
  // Un rythme à coups forts et légers se joue avec deux boutons : l'enfant peut faire tout ce qu'il entend. Se tromper de
  // force n'est pas une faute : seul le moment compte.
  const two = patterns.some((x) => x.hits.includes('X') && x.hits.includes('x'));
  const play = (kind) => { playInstrument(spec.instrument, kind === 'leger' ? 60 : 45, { quiet: true, kind: 'sfx' }); game.hit(two ? kind : undefined); };
  const look = { icon: spec.icon, emoji: spec.emoji || '🔨', onHit: play };
  const pad = two ? tapPair({ ...look, labels: spec.labels }) : tapPad(look);
  const game = rhythmGame({
    later: api.later, hint: spec.hint, ready: pad.ready, playText: spec.playText, ...(two && { kinds: ['leger', 'fort'], anySound: true }),
    cells: ({ steps }) => (spec.ear ? steps.map((_, i) => h('span', { class: `beat${i % group === 0 ? ' debut' : ''}` }, h('b', {}, '?'))) : beatCells(steps, group)),
    guide: (i, lap, delay) => { if (i % group === 0) playInstrument(spec.guide || 'tambour', i ? 60 : 45, { delay, vel: lap.mode === 'example' ? 0.3 : 0.6, quiet: true }); },
    model: (step, delay, vel) => playInstrument(spec.instrument, step.strong ? 45 : 60, { delay, vel }),
    onTrouble: api.bad,
    onWin(errors) {
      round++;
      if (spec.ear) game.grid.replaceChildren(...beatCells(stepsOf(patterns[round - 1].hits), group)); // on découvre le rythme
      api.progress(round, patterns.length);
      api.good(undefined, errors);
      api.later(() => (round >= patterns.length ? api.done() : next()), spec.ear ? 2600 : 1500);
    },
  });
  const next = () => game.start({
    name: patterns[round].name, steps: stepsOf(patterns[round].hits, two), pulse: spec.pulse[level],
    ear: spec.ear, need: spec.need, ...(spec.ghost && { ghost: spec.ghost[level], need: spec.need ?? 1, examples: 1 }),
  });
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, game.status, game.lights, h('div', { class: `rythme${long ? ' long' : ''}` }, game.grid, game.line.el), game.word, pad.el,
      keyHint(two ? 'Souris : clic gauche fort, clic droit léger. Clavier : une main pour chaque son.' : undefined)),
    h('div', { class: 'ex-tools' }, game.button));
  if (two) rhythmKeys(api.key, pad.strong, pad.light); else rhythmKeys(api.key, pad.key);
  api.onCleanup(game.stop);
  api.progress(0, patterns.length);
  next();
}

/** 'X-xX' → un pas par signe : { strong } ou null (silence). two : chaque force est un son à part (kind). */
const stepsOf = (hits, two = false) => [...hits].map((c) => (c === '-' ? null : { strong: c === 'X', ...(two && { kind: c === 'X' ? 'fort' : 'leger' }) }));

/** L'ordre des cases dans le morceau : une case peut revenir (forme en pyramide : 0 1 2 1 0). */
const shapeOf = (spec) => spec.shape || Array.from({ length: spec.slots }, (_, i) => i);

/** Composer : choisir des phrases, la dernière doit « rentrer à la maison » (finir sur spec.tonic). */
function compose(api, spec) {
  const slots = Array(spec.slots).fill(null);
  const shape = shapeOf(spec);
  const isRepeat = (i) => shape.indexOf(shape[i]) < i;
  const caption = (i) => spec.slotNames?.[shape[i]] || [String(i + 1), i === shape.length - 1 ? 'la fin' : i ? 'la suite' : 'le début'];
  const home = noteName(midiToNote(spec.tonic));
  const layers = new Set(spec.layers.map((l) => l.id));
  let timers = [];
  const quiet = () => {
    stopMusic();
    timers.splice(0).forEach(clearTimeout);
    slotEls.forEach((el) => el.classList.remove('now'));
  };
  const cardById = Object.fromEntries(spec.cards.map((c) => [c.id, c]));
  const slotEls = shape.map((s) => h('button', { type: 'button', onclick: () => { if (slots[s]) { slots[s] = null; draw(); } } }));
  const cookBtn = h('button', { class: 'btn big good', type: 'button', onclick: () => cook() }, spec.cookLabel);
  const layerRow = h('div', { class: 'ex-tools' });

  function draw() {
    slotEls.forEach((el, i) => {
      const c = cardById[slots[shape[i]]];
      const [title, hint] = caption(i);
      el.className = `slot${c ? ' full' : ''}${isRepeat(i) ? ' repeat' : ''}`;
      el.style.setProperty('--c', c?.color || '#cfc7e4');
      el.style.setProperty('--s', shape[i]);
      const small = isRepeat(i) ? 'revient' : c ? (c.home ? '🏠 rentre à la maison' : '☁️ reste en l’air') : hint;
      el.replaceChildren(h('strong', {}, c ? c.name : title), h('small', {}, small));
      el.title = c ? 'Toucher pour enlever' : '';
    });
    cookBtn.disabled = slots.some((s) => !s);
    layerRow.replaceChildren(...spec.layers.map((l) => h('button', {
      class: `btn small ${layers.has(l.id) ? 'on' : 'ghost'}`, type: 'button', style: `--c:${l.color}`, 'aria-pressed': layers.has(l.id) ? 'true' : 'false',
      onclick: () => { if (layers.has(l.id)) layers.delete(l.id); else layers.add(l.id); draw(); },
    }, l.name)));
    api.progress(slots.filter(Boolean).length, slots.length);
  }
  function add(c) {
    quiet();
    playScore({ pulse: spec.pulse, parts: [{ instrument: spec.preview, notes: c.notes }] });
    const i = slots.indexOf(null);
    if (i >= 0) { slots[i] = c.id; draw(); }
  }
  function cook() {
    if (slots.some((s) => !s)) return;
    quiet();
    const recipe = [...slots];
    const phrases = shape.map((s) => cardById[recipe[s]]);
    const seconds = playScore(spec.arrange(phrases.map((c) => c.notes), layers));
    const each = (phrases[0].notes.beats * spec.pulse) * 1000;
    timers = phrases.map((_, i) => api.later(() => { slotEls.forEach((el, k) => el.classList.toggle('now', k === i)); }, i * each));
    const rests = phrases.at(-1).home;
    timers.push(api.later(() => {
      slotEls.forEach((el) => el.classList.remove('now'));
      if (!rests) { api.bad(spec.hint); return; }
      api.state.recipe = recipe;
      confetti(60);
      api.good(spec.praise);
      finish.hidden = false;
      finish.focus({ preventScroll: true });
    }, seconds * 1000 + 300));
  }
  const finish = h('button', { class: 'btn big pink', type: 'button', hidden: true, onclick: () => api.done() }, spec.doneLabel);

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, h('p', { class: 'adv-ask' }, spec.ask), h('div', { class: `slots${spec.shape ? ' stepped' : ''}`, style: `--n:${shape.length}` }, slotEls), layerRow, h('div', { class: 'ex-tools' }, cookBtn, finish)),
    h('div', { class: 'phrase-cards' }, spec.cards.map((c, i) => h('button', { class: 'answer', type: 'button', style: `--c:${c.color}`, onclick: () => add(c) },
      h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)),
      h('span', { class: 'answer-label' }, c.name),
      h('span', { class: 'answer-sub' }, c.home ? `🏠 finit sur ${home}` : `☁️ finit sur ${noteName(spell(c.notes.at(-1).midi, spec.flats))}`)))));
  draw();
}

export const CHALLENGES = { quiz, exercise, echo, rhythm, compose, signs };

/** Rejoue la recette composée par l'enfant (null s'il n'y en a pas). */
export function recipeScore(spec, recipe) {
  const phrases = shapeOf(spec).map((s) => spec.cards.find((c) => c.id === recipe?.[s])?.notes);
  return phrases.every(Boolean) ? spec.arrange(phrases, new Set(spec.layers.map((l) => l.id))) : null;
}

