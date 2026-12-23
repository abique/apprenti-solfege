// Types de défis disponibles pour les étapes d'aventure. Chaque défi reçoit :
//   api   : { panel, say, mood, good, bad, progress, done, key, later, onCleanup, profile, secondary, color, state }
//   spec  : la description écrite dans le fichier de l'aventure
//   level : 0 (débutant), 1 ou 2, d'après le niveau de l'enfant dans l'exercice proche (spec.skill)
// Règle commune : on ne perd jamais. Une erreur donne un indice, puis on réessaie.
import { CATEGORIES } from '../exercises/index.js';
import { getTrack, recordPractice } from '../adaptive.js';
import { getCtx, setInstrument, stopMusic } from '../audio.js';
import { INSTRUMENTS, playInstrument } from '../instruments.js';
import { midiToNote, noteName, noteSubName, STEP_COLORS } from '../music.js';
import { h, shuffle, answerButton, animate, confetti } from '../ui.js';
import { playScore } from './score.js';

/** Rangée de notes à toucher : tuyaux de flûte ou cordes de lyre. */
export function notePads({ instrument, midis, secondary, onPress }) {
  const el = h('div', { class: `pads pads-${instrument}` });
  const buttons = midis.map((midi, i) => {
    const n = midiToNote(midi);
    const b = h('button', {
      class: 'pad', type: 'button', style: `--c:${STEP_COLORS[n.step]};--i:${i};--n:${midis.length}`,
      onclick: () => { playInstrument(instrument, midi, { dur: 0.5, quiet: true }); flash(i); onPress?.(midi, i); },
    }, h('span', { class: 'pad-body', 'aria-hidden': 'true' }), h('strong', {}, noteName(n)), h('small', {}, noteSubName(n, secondary)));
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

/** Phrase au hasard : de petits pas entre des notes voisines, sans rester sur place. */
export function randomPhrase(midis, length, rnd = Math.random) {
  let i = Math.floor(rnd() * Math.min(3, midis.length));
  const out = [midis[i]];
  while (out.length < length) {
    const steps = [-2, -1, -1, 1, 1, 2].filter((s) => midis[i + s] !== undefined);
    i += steps[Math.floor(rnd() * steps.length)];
    out.push(midis[i]);
  }
  return out;
}

/** Écho : réécouter une petite phrase et la rejouer. */
function echo(api, spec, level) {
  const midis = spec.pads[level];
  const lengths = spec.lengths[level];
  let round = 0;
  let phrase = [];
  let pos = 0;
  let misses = 0;
  let listening = false;
  let timers = []; // réécouter au milieu d'une phrase repart proprement du début
  const pads = notePads({ instrument: spec.instrument, midis, secondary: api.secondary, onPress: (m) => press(m) });
  const trail = h('div', { class: 'echo-trail', 'aria-hidden': 'true' });
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });

  function drawTrail() {
    trail.replaceChildren(...phrase.map((m, i) => h('span', { class: i < pos ? 'on' : '', style: `--c:${STEP_COLORS[midiToNote(m).step]}` })));
  }
  function play(help = false) {
    stopMusic();
    timers.splice(0).forEach(clearTimeout);
    listening = false;
    pos = 0;
    drawTrail();
    status.textContent = 'Écoute bien…';
    const beat = help ? 0.75 : 0.55;
    phrase.forEach((m, i) => {
      playInstrument(spec.instrument, m, { delay: 0.2 + i * beat, dur: beat * 0.85 });
      // Première note toujours montrée ; les autres seulement quand on a besoin d'aide.
      if (help || i === 0) timers.push(api.later(() => pads.flash(midis.indexOf(m)), (0.23 + i * beat) * 1000));
    });
    timers.push(api.later(() => { listening = true; status.textContent = 'À toi !'; }, (0.2 + phrase.length * beat) * 1000));
  }
  function press(m) {
    if (!listening) return;
    if (m === phrase[pos]) {
      pos++;
      drawTrail();
      if (pos < phrase.length) return;
      listening = false;
      round++;
      misses = 0;
      status.textContent = '✨';
      api.progress(round, lengths.length);
      api.good();
      api.later(() => (round >= lengths.length ? api.done() : start()), 1500);
    } else {
      listening = false;
      misses++;
      status.textContent = 'On réécoute…';
      api.bad(misses > 1 ? 'Regarde les notes qui s’allument, puis rejoue-les.' : spec.hint);
      timers.push(api.later(() => play(misses > 1), 1300));
    }
  }
  function start() {
    let next;
    do next = randomPhrase(midis, lengths[round]); while (next.join() === phrase.join());
    phrase = next;
    play();
  }
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, trail, pads.el),
    h('div', { class: 'ex-tools' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (pos < phrase.length) play(misses > 1); } }, '🔁 Réécouter')));
  api.key(' ', () => { if (pos < phrase.length) play(misses > 1); });
  api.progress(0, lengths.length);
  api.later(start, 600);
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

/** Rythme : écouter le modèle (deux fois), puis le taper en même temps que le tambour. */
function rhythm(api, spec, level) {
  const patterns = shuffle(spec.patterns[level]);
  const goal = patterns.length;
  const REPEAT = 2;
  let round = 0;
  let misses = 0;
  let taps = null;
  let origin = 0;

  const cells = Array.from({ length: 6 }, () => h('span', { class: 'beat' }));
  const track = h('div', { class: 'beats', 'aria-hidden': 'true' }, h('div', {}, cells.slice(0, 3)), h('div', {}, cells.slice(3)));
  const status = h('p', { class: 'adv-ask', 'aria-live': 'assertive' });
  const tapBtn = h('button', { class: 'tap-pad', type: 'button' }, spec.emoji || '🔨', h('small', {}, 'Tape ici'));
  const hit = () => {
    playInstrument(spec.instrument, 45, { quiet: true, kind: 'sfx' });
    animate(tapBtn, 'hit');
    taps?.push(getCtx().currentTime - origin);
  };
  tapBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); });
  let spaceAt = -1000;
  // Clavier (Entrée) et lecteurs d'écran ; la barre d'espace est déjà comptée par api.key.
  tapBtn.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - spaceAt > 600) hit(); });

  const pulseLen = () => spec.pulse[level] * (1 + Math.min(misses, 3) * 0.1); // plus lent après une erreur
  const onsets = (p) => [...p].flatMap((c, i) => (c === '-' ? [] : [i]));
  function light(count, pulse, fromMs) {
    for (let i = 0; i < count; i++) {
      api.later(() => cells.forEach((c, k) => c.classList.toggle('now', k === i % 6)), fromMs + i * pulse * 1000);
    }
    api.later(() => cells.forEach((c) => c.classList.remove('now')), fromMs + count * pulse * 1000);
  }

  function show() {
    const { hits: p } = patterns[round];
    cells.forEach((c, i) => { c.className = `beat${p[i] === '-' ? '' : ' on'}${i % 3 === 0 ? ' strong' : ''}`; });
  }
  function listen() {
    stopMusic();
    taps = null;
    show();
    const p = patterns[round];
    const pulse = pulseLen();
    status.textContent = `Écoute : « ${p.name} »`;
    tapBtn.classList.remove('ready');
    for (let r = 0; r < REPEAT; r++) for (const i of onsets(p.hits)) playInstrument(spec.instrument, i % 3 ? 60 : 45, { delay: 0.3 + (r * 6 + i) * pulse });
    light(6 * REPEAT, pulse, 330);
    api.later(play, (0.3 + 6 * REPEAT * pulse) * 1000 + 350);
  }
  function play() {
    const p = patterns[round];
    const pulse = pulseLen();
    const lead = 6; // une mesure pour se préparer
    status.textContent = 'Prépare-toi… 1, 2…';
    for (let i = 0; i < lead + 6 * REPEAT; i += 3) playInstrument('tambour', i % 6 ? 60 : 45, { delay: i * pulse, vel: 0.6, quiet: true });
    origin = getCtx().currentTime + 0.03 + lead * pulse;
    light(lead + 6 * REPEAT, pulse, 30);
    api.later(() => { status.textContent = 'À toi, tape !'; tapBtn.classList.add('ready'); }, lead * pulse * 1000 - 200);
    taps = [];
    api.later(() => {
      const expected = Array.from({ length: REPEAT }, (_, r) => onsets(p.hits).map((i) => (r * 6 + i) * pulse)).flat();
      // Les coups d'échauffement pendant la mesure de préparation ne comptent pas.
      const mine = taps.filter((t) => t > -pulse * 0.8);
      taps = null;
      tapBtn.classList.remove('ready');
      const result = judgeTaps(expected, mine, Math.min(pulse * 0.62, 0.13 + misses * 0.03));
      if (result.ok) {
        round++;
        misses = 0;
        status.textContent = '✨';
        api.progress(round, goal);
        api.good();
        api.later(() => (round >= goal ? api.done() : listen()), 1500);
      } else {
        misses++;
        status.textContent = 'On réessaie ?';
        api.bad(!mine.length ? 'Tape sur le gros bouton (ou la barre d’espace) quand je dis « À toi » !'
          : mine.length > expected.length ? 'Un peu trop de coups ! Regarde les ronds pleins.'
            : mine.length < expected.length ? 'Il manque des coups ! Regarde les ronds pleins.' : spec.hint);
        api.later(listen, 2200);
      }
    }, (lead + 6 * REPEAT) * pulse * 1000 + 350);
  }
  api.panel.replaceChildren(h('div', { class: 'ex-stage card' }, status, track, tapBtn));
  api.key(' ', (e) => {
    if (e.repeat) return;
    spaceAt = performance.now();
    hit();
  });
  api.progress(0, goal);
  api.later(listen, 600);
}

/** Composer : choisir des phrases, la dernière doit « rentrer à la maison ». */
function compose(api, spec) {
  const slots = Array(spec.slots).fill(null);
  const layers = new Set(spec.layers.map((l) => l.id));
  let timers = [];
  const quiet = () => {
    stopMusic();
    timers.splice(0).forEach(clearTimeout);
    slotEls.forEach((el) => el.classList.remove('now'));
  };
  const cardById = Object.fromEntries(spec.cards.map((c) => [c.id, c]));
  const slotEls = slots.map((_, i) => h('button', { class: 'slot', type: 'button', onclick: () => { if (slots[i]) { slots[i] = null; draw(); } } }));
  const cookBtn = h('button', { class: 'btn big good', type: 'button', onclick: () => cook() }, spec.cookLabel);
  const layerRow = h('div', { class: 'ex-tools' });

  function draw() {
    slotEls.forEach((el, i) => {
      const c = slots[i] && cardById[slots[i]];
      el.className = `slot${c ? ' full' : ''}${i === slots.length - 1 ? ' last' : ''}`;
      el.style.setProperty('--c', c?.color || '#cfc7e4');
      el.replaceChildren(h('strong', {}, c ? c.name : String(i + 1)), h('small', {}, c ? (c.home ? '🏠 rentre à la maison' : '☁️ reste en l’air') : i === slots.length - 1 ? 'la fin' : i ? 'la suite' : 'le début'));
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
    playScore({ pulse: spec.pulse, parts: [{ instrument: 'lyre', notes: c.notes }] });
    const i = slots.indexOf(null);
    if (i >= 0) { slots[i] = c.id; draw(); }
  }
  function cook() {
    if (slots.some((s) => !s)) return;
    quiet();
    const recipe = [...slots];
    const phrases = recipe.map((id) => cardById[id]);
    const seconds = playScore(spec.arrange(phrases.map((c) => c.notes), layers));
    const each = (phrases[0].notes.beats * spec.pulse) * 1000;
    timers = phrases.map((_, i) => api.later(() => { slotEls.forEach((el, k) => el.classList.toggle('now', k === i)); }, i * each));
    const home = phrases.at(-1).home;
    timers.push(api.later(() => {
      slotEls.forEach((el) => el.classList.remove('now'));
      if (!home) { api.bad(spec.hint); return; }
      api.state.recipe = recipe;
      confetti(60);
      api.good(spec.praise);
      finish.hidden = false;
      finish.focus({ preventScroll: true });
    }, seconds * 1000 + 300));
  }
  const finish = h('button', { class: 'btn big pink', type: 'button', hidden: true, onclick: () => api.done() }, spec.doneLabel);

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, h('p', { class: 'adv-ask' }, spec.ask), h('div', { class: 'slots' }, slotEls), layerRow, h('div', { class: 'ex-tools' }, cookBtn, finish)),
    h('div', { class: 'phrase-cards' }, spec.cards.map((c, i) => h('button', { class: 'answer', type: 'button', style: `--c:${c.color}`, onclick: () => add(c) },
      h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)),
      h('span', { class: 'answer-label' }, c.name),
      h('span', { class: 'answer-sub' }, c.home ? '🏠 finit sur Ré' : `☁️ finit sur ${noteName(midiToNote(c.notes.at(-1).midi))}`)))));
  draw();
}

export const CHALLENGES = { quiz, exercise, echo, rhythm, compose };

/** Rejoue la recette composée par l'enfant (null s'il n'y en a pas). */
export function recipeScore(spec, recipe) {
  const phrases = (recipe || []).map((id) => spec.cards.find((c) => c.id === id)?.notes).filter(Boolean);
  return phrases.length ? spec.arrange(phrases, new Set(spec.layers.map((l) => l.id))) : null;
}

