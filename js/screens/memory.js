// Mémoire musicale : écouter une phrase ou un rythme, le rejouer, et il s'allonge. Trois erreurs, et on compte !
import { store, touchStreak } from '../storage.js';
import { companionSVG } from '../companion.js';
import { phraseGame } from '../adventures/challenges.js';
import { playInstrument } from '../instruments.js';
import { makeRhythm, makeTune } from '../melody.js';
import { keyHint, rhythmKeys, rhythmRecall, tapPad } from '../rhythmLoop.js';
import { sfxBad, sfxGood, sfxLevelUp, sfxPop, stopMusic } from '../audio.js';
import {
  AUTO_SOUND, LIVES, MEMORY_LEVELS, MEMORY_RHYTHMS, MEMORY_SOUNDS, MEMORY_STEPS, chosenSound, firstPart, isUnlocked,
  lengthText, memoryRecord, memoryStep, memoryUnit, nextLength, recordKey, recordMemory, soundFor, unlockHint,
} from '../memory.js';
import { h, fr, digitOf, pick, animate, confetti, modal, BACK_ICON } from '../ui.js';

const GOOD = ['Bravo ! Voici la suite…', 'すごい！ Sugoi !', 'Quelle mémoire !', 'Oui ! On continue…', 'Parfait ! Encore un peu…', 'やったね！ Yatta !'];
const TUNE_BARS = 32; // de quoi jouer très longtemps

// ---------- Choix du niveau, de la façon de grandir et du son ----------
const dots = (groups) => h('span', { class: 'memory-dots', 'aria-hidden': 'true' }, groups.map(([n, fresh]) => h('span', { class: fresh ? 'neuf' : '' }, Array.from({ length: n }, () => h('i', {})))));

export function renderMemorySetup({ app, navigate }) {
  const p = store.profile;
  const steps = h('div', { class: 'memory-steps', role: 'group', 'aria-label': 'Comment la phrase grandit' });
  const tunes = h('section', { class: 'chrono-levels' });
  const rhythms = h('section', { class: 'chrono-levels memory-rhythms' });
  const sounds = h('div', { class: 'memory-sounds', role: 'group', 'aria-label': 'Instrument' });

  function drawSteps() {
    const now = memoryStep(p);
    steps.replaceChildren(...MEMORY_STEPS.map((s) => h('button', {
      class: `memory-step${s === now ? ' on' : ''}`, type: 'button', 'aria-pressed': String(s === now),
      onclick: () => { p.settings.memoryStep = s.id; store.save(); sfxPop(); draw(); },
    }, dots(s.id === 'note' ? [[3, false], [1, true]] : [[4, false], [4, true]]), h('strong', {}, s.name), h('small', {}, s.desc))));
  }
  function row(level, i) {
    const open = isUnlocked(p, level);
    const step = memoryStep(p).id;
    const best = memoryRecord(p, level, step);
    const sound = level.rhythm ? '' : ` · ${soundFor(p, level).name}`;
    return h('button', {
      type: 'button', class: `chrono-level${open ? '' : ' locked'}`, style: `--c:${level.color}`, disabled: !open,
      onclick: () => navigate(`#/memory/${level.id}`),
    },
    h('span', { class: 'chrono-level-num' }, open ? String(i + 1) : '🔒'),
    h('span', { class: 'chrono-level-name' }, level.name, h('small', {}, open ? `${level.desc}${sound}` : `À gagner ${unlockHint(level)}`)),
    h('span', { class: 'chrono-level-best' }, !open ? '' : best ? `🏆 ${lengthText(level, step, best)}` : 'Pas encore de record'));
  }
  function drawSounds() {
    const now = chosenSound(p);
    sounds.replaceChildren(...[AUTO_SOUND, ...MEMORY_SOUNDS].map((s) => {
      const open = isUnlocked(p, s);
      return h('button', {
        class: `btn small ${s === now ? 'on' : 'ghost'}${open ? '' : ' locked'}`, type: 'button', 'aria-pressed': String(s === now),
        onclick: () => {
          if (!open) { modal({ title: '🔒 Pas encore !', body: `Ce son se gagne en aventure, ${unlockHint(s)}. En attendant, « Automatique » le joue déjà dans sa gamme à lui.` }); return; }
          p.settings.memorySound = s.id;
          store.save();
          stopMusic();
          if (s !== AUTO_SOUND) [60, 64, 67].forEach((m, i) => playInstrument(s.id, m, { delay: i * 0.18, dur: 0.5 })); else sfxPop();
          draw();
        },
      }, open ? (s === AUTO_SOUND ? `✨ ${s.name}` : s.name) : `🔒 ${s.name}`);
    }));
  }
  function draw() {
    drawSteps();
    drawSounds();
    tunes.replaceChildren(...MEMORY_LEVELS.map(row));
    rhythms.replaceChildren(...MEMORY_RHYTHMS.map(row));
  }
  draw();

  app.append(
    h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour', html: BACK_ICON, onclick: () => navigate('#/home') }),
      h('h1', { style: 'font-size:1.6rem' }, 'Mémoire musicale')),
    h('section', { class: 'card chrono-intro', style: '--c:#3fcf9c' },
      h('div', { class: 'mascot-svg', html: companionSVG(p, { mood: 'sing', size: '100%' }) }),
      h('div', {},
        h('p', { style: 'margin:0 0 6px;font-weight:800' }, 'Écoute, puis rejoue de mémoire. À chaque réussite, la phrase grandit !'),
        h('p', { class: 'muted', style: 'margin:0' }, `Tu peux te tromper ${LIVES - 1} fois : je te la remontre alors avec les lumières. Astuce : chante-la dans ta tête !`))),
    steps,
    h('h2', { class: 'rythme-titre' }, 'Retenir un rythme'), rhythms,
    h('h2', { class: 'rythme-titre' }, 'Retenir une mélodie'), tunes,
    h('section', { class: 'card memory-sound' }, h('h2', {}, 'Avec quel instrument ?'), sounds,
      h('p', { class: 'muted', style: 'margin:0' }, fr('« Automatique » choisit l’instrument qui va bien avec chaque gamme.'))));
}

// ---------- Partie ----------
export function runMemory({ app, navigate, onCleanup }, level) {
  const p = store.profile;
  const step = memoryStep(p).id;
  const sound = soundFor(p, level);
  const prevBest = memoryRecord(p, level, step);
  const text = (n) => lengthText(level, step, n);
  const tune = level.rhythm ? makeRhythm({ bars: TUNE_BARS, style: level.style }) : makeTune(level.midis, { bars: TUNE_BARS, style: level.style });
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let phrase = [];
  let size = 0; // longueur de la phrase, en notes ou en mesures
  let longest = 0;
  let lives = LIVES;
  let earned = 0;
  let over = false;
  let enter = null;

  const lengthChip = h('span', { class: 'chip chrono-score', title: 'Longueur de la phrase' });
  const livesChip = h('span', { class: 'chip memory-lives' });
  const recordChip = h('span', { class: 'chip', title: 'Ton record à ce niveau' }, prevBest ? `🏆 ${prevBest}` : '🏆 —');
  const face = h('div', { class: 'mascot-svg' });
  const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const setMood = (mood = 'idle', anim = '') => {
    face.innerHTML = companionSVG(p, { mood, size: '100%' });
    face.className = 'mascot-svg';
    if (anim) animate(face, `anim-${anim}`); else if (mood === 'idle') face.classList.add('idle-bob');
  };
  const say = (s) => { bubble.textContent = fr(s); animate(bubble, 'pop'); };
  function chips() {
    lengthChip.textContent = `♪ ${text(size)}`;
    livesChip.textContent = '💛'.repeat(lives) + '🤍'.repeat(LIVES - lives);
    livesChip.setAttribute('aria-label', `${lives} essai${lives > 1 ? 's' : ''} restant${lives > 1 ? 's' : ''}`);
  }

  const reward = step === 'mesure' ? 2 : 1;
  function onRight() {
    longest = size;
    earned += reward;
    p.notes += reward;
    store.save();
    sfxGood();
    setMood('happy', 'jump');
    say(prevBest && longest > prevBest && !beaten ? 'Record battu ! 🏆 On continue ?' : pick(GOOD));
    beaten = longest > prevBest;
    later(grow, 1300);
  }
  function onWrong(advice = '') {
    lives--;
    chips();
    sfxBad();
    setMood('sad', 'shake');
    if (!lives) { say('On compte ta plus longue phrase !'); later(finish, 1200); return; }
    say(`${advice} ${lives === 1 ? 'Dernier essai ! Regarde bien les lumières.' : 'Pas grave ! Je te le remontre avec les lumières.'}`.trim());
    game.again(true, 1800);
    later(() => setMood(), 1500);
  }
  let beaten = false;
  // Deux jeux, un même déroulement : des notes sur un instrument, ou des coups sur un tambour.
  const pad = level.rhythm ? tapPad({ emoji: '🥁', onHit() { playInstrument(level.sound, 45, { quiet: true, kind: 'sfx' }); game.hit(); } }) : null;
  const game = level.rhythm
    ? rhythmRecall({
      later, unit: memoryUnit(level.style, 0), coarse: level.style === 'simple' ? 2 : 1, onRight, onWrong, ready: pad.ready,
      sound: (n, delay) => playInstrument(level.sound, 45, { delay, vel: 0.85 }),
      tick: (delay) => playInstrument('mains', 60, { delay, vel: 0.16, quiet: true }),
    })
    : phraseGame({
      instrument: sound.id, midis: level.midis, flats: level.flats, lights: level.lights, unit: (count) => memoryUnit(level.style, count),
      secondary: p.settings.secondary || 'en', later, onRight, onWrong: () => onWrong(),
    });

  function grow() {
    size = nextLength(step, size, prevBest);
    if (level.rhythm && step === 'note') size = Math.max(3, size); // deux coups, ce n'est pas encore un rythme
    phrase = firstPart(tune, step, size);
    chips();
    setMood();
    game.start(phrase);
  }

  const replay = () => game.replay();
  const panel = h('div', { class: 'ex-play' },
    h('div', { class: 'ex-stage card' }, game.status, game.trail, ...(pad ? [game.answer, pad.el, keyHint()] : [game.pads.el])),
    h('div', { class: 'ex-tools' }, h('button', { class: 'btn ghost', type: 'button', onclick: replay }, '🔁 Réécouter')));
  const main = h('div', { class: 'ex-main' }, h('div', { class: 'ex-mascot' }, bubble, face), panel);
  app.append(h('section', { class: 'ex memory', style: `--c:${level.color}` },
    h('header', { class: 'ex-top' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour au choix du niveau', title: 'Retour au choix du niveau', html: BACK_ICON, onclick: () => navigate('#/memory') }),
      h('div', { class: 'ex-title' }, h('h2', {}, 'Mémoire musicale'), h('div', { class: 'ex-level' }, `${level.name} · ${level.rhythm ? memoryStep(p).name : sound.name}`)),
      h('div', { class: 'chrono-chips' }, lengthChip, livesChip, recordChip)),
    main));

  const tapKeys = {};
  if (pad) rhythmKeys((k, fn) => { tapKeys[k] = fn; }, pad.key);
  function onKey(e) {
    if (e.target.matches?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    const tapKey = !over && (tapKeys[e.key] || tapKeys[e.code]);
    if (tapKey) { e.preventDefault(); tapKey(e); }
    else if (!pad && digitOf(e) && !over) {
      const b = game.pads.buttons[digitOf(e) - 1];
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.key === ' ' && !over) { e.preventDefault(); replay(); }
    else if (e.key === 'r' && !over) replay();
    else if (e.key === 'Enter' && enter && !e.target.closest?.('button')) { e.preventDefault(); enter(); }
  }
  window.addEventListener('keydown', onKey);
  onCleanup(() => { timers.forEach(clearTimeout); game.stop(); window.removeEventListener('keydown', onKey); });

  function finish() {
    over = true;
    game.stop();
    stopMusic();
    touchStreak(p);
    const res = recordMemory(p, recordKey(level, step), longest);
    store.save();
    const better = res.isRecord && res.prevBest > 0;
    if (better) { sfxLevelUp(); confetti(90); } else if (res.isRecord) { sfxLevelUp(); confetti(40); } else sfxPop();
    const restart = () => navigate(`#/memory/${level.id}`);
    enter = restart;
    const melody = firstPart(tune, step, longest);
    recordChip.textContent = `🏆 ${res.best || '—'}`;
    main.replaceWith(h('div', { class: 'summary card', style: `--c:${level.color}` },
      h('div', { class: 'mascot-svg idle-bob', html: companionSVG(p, { mood: longest ? 'happy' : 'idle', size: '100%' }) }),
      h('h2', {}, better ? 'Nouveau record ! 🏆' : res.isRecord ? 'Premier record ! 🎶' : longest ? 'Belle mémoire ! 👍' : 'On s’échauffe ! 💪'),
      longest ? h('div', { class: 'summary-score' }, String(longest), h('small', {}, ` ${text(longest).replace(/^\d+ /, '')} de mémoire`)) : null,
      h('div', { class: 'summary-row' },
        h('span', { class: 'chip' }, `🏆 Record : ${res.best ? text(res.best) : '—'}`),
        earned ? h('span', { class: 'chip notes' }, `+${earned} ♪`) : null,
        res.bonus ? h('span', { class: 'chip' }, `Record battu : +${res.bonus} ♪`) : null),
      longest ? null : h('p', { class: 'muted', style: 'margin:0;max-width:440px' }, level.rhythm ? 'Chante le rythme (« ta, ta-ta, ta ») avant de le taper : ça aide beaucoup !' : 'Chante la phrase dans ta tête avant de la rejouer : ça aide beaucoup !'),
      melody.length ? h('button', { class: 'btn ghost', type: 'button', onclick: () => { stopMusic(); const unit = memoryUnit(level.style, 0); melody.forEach((n) => playInstrument(level.rhythm ? level.sound : sound.id, n.midi ?? 45, { delay: n.at * unit, dur: Math.max(0.24, n.len * unit * 0.9) })); } }, level.rhythm ? '🥁 Réécouter mon rythme' : '🎶 Réécouter ma mélodie') : null,
      h('div', { class: 'summary-row' },
        h('button', { class: 'btn big', type: 'button', onclick: restart }, 'Rejouer'),
        h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate('#/memory') }, 'Autre niveau'),
        h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate('#/home') }, 'Menu'))));
  }

  setMood();
  say(prevBest ? `Ton record : ${text(prevBest)}. On repart de la moitié !` : 'Écoute bien, puis rejoue !');
  chips();
  later(grow, 1000);
}
