// Mémoire musicale : écouter une phrase, la rejouer, et elle s'allonge d'une note. Trois erreurs, et on compte !
import { store, touchStreak } from '../storage.js';
import { companionSVG } from '../companion.js';
import { growPhrase, phraseGame } from '../adventures/challenges.js';
import { playInstrument } from '../instruments.js';
import { sfxBad, sfxGood, sfxLevelUp, sfxPop, stopMusic } from '../audio.js';
import { LIVES, MEMORY_LEVELS, MEMORY_SOUNDS, START_LENGTH, isUnlocked, memoryBeat, recordMemory, unlockHint } from '../memory.js';
import { h, fr, pick, animate, confetti, modal, BACK_ICON } from '../ui.js';

const GOOD = ['Bravo ! Une note de plus…', 'すごい！ Sugoi !', 'Quelle mémoire !', 'Oui ! On continue…', 'Parfait ! Encore une…', 'やったね！ Yatta !'];
const plural = (n) => `${n} note${n > 1 ? 's' : ''}`;

function currentSound(p) {
  const s = MEMORY_SOUNDS.find((x) => x.id === p.settings.memorySound);
  return s && isUnlocked(p, s) ? s : MEMORY_SOUNDS[0];
}

// ---------- Choix du niveau et du son ----------
export function renderMemorySetup({ app, navigate }) {
  const p = store.profile;
  const sounds = h('div', { class: 'memory-sounds', role: 'group', 'aria-label': 'Instrument' });
  function drawSounds() {
    const now = currentSound(p);
    sounds.replaceChildren(...MEMORY_SOUNDS.map((s) => {
      const open = isUnlocked(p, s);
      return h('button', {
        class: `btn small ${s === now ? 'on' : 'ghost'}${open ? '' : ' locked'}`, type: 'button', 'aria-pressed': String(s === now),
        onclick: () => {
          if (!open) { modal({ title: '🔒 Pas encore !', body: `Ce son se gagne en aventure, ${unlockHint(s)}.` }); return; }
          p.settings.memorySound = s.id;
          store.save();
          stopMusic();
          [60, 64, 67].forEach((m, i) => playInstrument(s.id, m, { delay: i * 0.18, dur: 0.5 }));
          drawSounds();
        },
      }, open ? s.name : `🔒 ${s.name}`);
    }));
  }
  drawSounds();

  const rows = MEMORY_LEVELS.map((level, i) => {
    const open = isUnlocked(p, level);
    const best = p.memory[level.id]?.best || 0;
    return h('button', {
      type: 'button', class: `chrono-level${open ? '' : ' locked'}`, style: `--c:${level.color}`, disabled: !open,
      onclick: () => navigate(`#/memory/${level.id}`),
    },
    h('span', { class: 'chrono-level-num' }, open ? String(i + 1) : '🔒'),
    h('span', { class: 'chrono-level-name' }, level.name, h('small', {}, open ? level.desc : `À gagner ${unlockHint(level)}`)),
    h('span', { class: 'chrono-level-best' }, !open ? '' : best ? `🏆 ${plural(best)}` : 'Pas encore de record'));
  });

  app.append(
    h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour', html: BACK_ICON, onclick: () => navigate('#/home') }),
      h('h1', { style: 'font-size:1.6rem' }, 'Mémoire musicale')),
    h('section', { class: 'card chrono-intro', style: '--c:#3fcf9c' },
      h('div', { class: 'mascot-svg', html: companionSVG(p, { mood: 'sing', size: '100%' }) }),
      h('div', {},
        h('p', { style: 'margin:0 0 6px;font-weight:800' }, 'Écoute la phrase, puis rejoue-la. À chaque réussite, elle gagne une note !'),
        h('p', { class: 'muted', style: 'margin:0' }, `Tu peux te tromper ${LIVES - 1} fois : je te remontre alors la phrase avec les lumières. Astuce : chante-la dans ta tête !`))),
    h('section', { class: 'chrono-levels' }, rows),
    h('section', { class: 'card memory-sound' }, h('h2', {}, 'Avec quel instrument ?'), sounds));
}

// ---------- Partie ----------
export function runMemory({ app, navigate, onCleanup }, level) {
  const p = store.profile;
  const sound = currentSound(p);
  const prevBest = p.memory[level.id]?.best || 0;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let phrase = [];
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
    lengthChip.textContent = `♪ ${plural(phrase.length)}`;
    livesChip.textContent = '💛'.repeat(lives) + '🤍'.repeat(LIVES - lives);
    livesChip.setAttribute('aria-label', `${lives} essai${lives > 1 ? 's' : ''} restant${lives > 1 ? 's' : ''}`);
  }

  const game = phraseGame({
    instrument: sound.id, midis: level.midis, flats: level.flats, lights: level.lights, beat: memoryBeat,
    secondary: p.settings.secondary || 'en', later,
    onRight() {
      longest = phrase.length;
      earned++;
      p.notes++;
      store.save();
      sfxGood();
      setMood('happy', 'jump');
      say(longest === prevBest + 1 && prevBest ? 'Record battu ! 🏆 Encore une…' : pick(GOOD));
      later(grow, 1300);
    },
    onWrong() {
      lives--;
      chips();
      sfxBad();
      setMood('sad', 'shake');
      if (!lives) { say('On compte tes notes !'); later(finish, 1200); return; }
      say(lives === 1 ? 'Dernier essai ! Regarde bien les lumières.' : 'Pas grave ! Je te la remontre avec les lumières.');
      game.again(true, 1500);
      later(() => setMood(), 1500);
    },
  });

  function grow() {
    phrase = growPhrase(level.midis, phrase);
    if (phrase.length < START_LENGTH) { grow(); return; }
    chips();
    setMood();
    game.start(phrase);
  }

  const panel = h('div', { class: 'ex-play' },
    h('div', { class: 'ex-stage card' }, game.status, game.trail, game.pads.el),
    h('div', { class: 'ex-tools' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => game.replay() }, '🔁 Réécouter')));
  const main = h('div', { class: 'ex-main' }, h('div', { class: 'ex-mascot' }, bubble, face), panel);
  app.append(h('section', { class: 'ex memory', style: `--c:${level.color}` },
    h('header', { class: 'ex-top' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour au choix du niveau', title: 'Retour au choix du niveau', html: BACK_ICON, onclick: () => navigate('#/memory') }),
      h('div', { class: 'ex-title' }, h('h2', {}, 'Mémoire musicale'), h('div', { class: 'ex-level' }, `${level.name} · ${sound.name}`)),
      h('div', { class: 'chrono-chips' }, lengthChip, livesChip, recordChip)),
    main));

  function onKey(e) {
    if (e.target.matches?.('input, textarea, select')) return;
    if (/^[1-9]$/.test(e.key) && !over) {
      const b = game.pads.buttons[Number(e.key) - 1];
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.key === ' ' && !over) { e.preventDefault(); game.replay(); }
    else if (e.key === 'Enter' && enter && !e.target.closest?.('button')) { e.preventDefault(); enter(); }
  }
  window.addEventListener('keydown', onKey);
  onCleanup(() => { timers.forEach(clearTimeout); game.stop(); window.removeEventListener('keydown', onKey); });

  function finish() {
    over = true;
    game.stop();
    stopMusic();
    touchStreak(p);
    const res = recordMemory(p, level.id, longest);
    store.save();
    const beaten = res.isRecord && res.prevBest > 0;
    if (beaten) { sfxLevelUp(); confetti(90); } else if (res.isRecord) { sfxLevelUp(); confetti(40); } else sfxPop();
    const replay = () => navigate(`#/memory/${level.id}`);
    enter = replay;
    const melody = phrase.slice(0, longest);
    recordChip.textContent = `🏆 ${res.best || '—'}`;
    main.replaceWith(h('div', { class: 'summary card', style: `--c:${level.color}` },
      h('div', { class: 'mascot-svg idle-bob', html: companionSVG(p, { mood: longest ? 'happy' : 'idle', size: '100%' }) }),
      h('h2', {}, beaten ? 'Nouveau record ! 🏆' : res.isRecord ? 'Premier record ! 🎶' : longest ? 'Belle mémoire ! 👍' : 'On s’échauffe ! 💪'),
      longest ? h('div', { class: 'summary-score' }, String(longest), h('small', {}, ` note${longest > 1 ? 's' : ''} de mémoire`)) : null,
      h('div', { class: 'summary-row' },
        h('span', { class: 'chip' }, `🏆 Record : ${res.best ? plural(res.best) : '—'}`),
        earned ? h('span', { class: 'chip notes' }, `+${earned} ♪`) : null,
        res.bonus ? h('span', { class: 'chip' }, `Record battu : +${res.bonus} ♪`) : null),
      longest ? null : h('p', { class: 'muted', style: 'margin:0;max-width:440px' }, 'Chante la phrase dans ta tête avant de la rejouer : ça aide beaucoup !'),
      melody.length ? h('button', { class: 'btn ghost', type: 'button', onclick: () => { stopMusic(); melody.forEach((m, i) => playInstrument(sound.id, m, { delay: i * 0.4, dur: 0.5 })); } }, '🎶 Réécouter ma mélodie') : null,
      h('div', { class: 'summary-row' },
        h('button', { class: 'btn big', type: 'button', onclick: replay }, 'Rejouer'),
        h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate('#/memory') }, 'Autre niveau'),
        h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate('#/home') }, 'Menu'))));
  }

  setMood();
  say(prevBest ? `Ton record : ${plural(prevBest)}. On y va ?` : 'Écoute bien, puis rejoue !');
  chips();
  later(grow, 1000);
}
