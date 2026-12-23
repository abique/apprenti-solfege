// Jeux de rythme : le choix du jeu et du niveau, puis la partie. Une mesure tourne en boucle, l'enfant joue avec.
import { store, touchStreak } from '../storage.js';
import { companionSVG } from '../companion.js';
import { CHALLENGES } from '../adventures/challenges.js';
import { sfxBad, sfxGood, sfxLevelUp, sfxPop, stopMusic } from '../audio.js';
import { ALL_RHYTHM_GAMES, RHYTHM_GAMES, RHYTHM_LEVELS, TRAVEL_GAMES, isRhythmOpen, recordRhythm, rhythmStars } from '../rhythm.js';
import { h, fr, digitOf, pick, animate, confetti, starsHTML, BACK_ICON } from '../ui.js';

const GOOD = ['Bravo !', 'Quel groove !', 'すごい！ Sugoi !', 'Ça balance !', 'やったね！ Yatta !', 'Tu as le rythme dans la peau !'];

/** #/rhythm/<jeu>/<niveau> → { game, level }, ou null si ce jeu n'existe pas ou n'est pas encore gagné. */
export function findRhythm(profile, id, levelText) {
  const game = ALL_RHYTHM_GAMES.find((g) => g.id === id);
  const level = Number(levelText);
  return game && isRhythmOpen(profile, game) && RHYTHM_LEVELS[level] && levelText !== '' ? { game, level } : null;
}

// ---------- Choix du jeu ----------
export function renderRhythmSetup({ app, navigate }) {
  const p = store.profile;
  const card = (game) => {
    const open = isRhythmOpen(p, game);
    return h('section', { class: `card rythme-jeu${open ? '' : ' locked'}`, style: `--c:${game.color}` },
      h('div', { class: 'cat-icon', html: open ? game.icon : '', ...(open ? {} : { 'data-lock': '🔒' }) }),
      h('div', { class: 'rythme-jeu-nom' }, h('h3', {}, game.name), h('p', {}, fr(open ? game.desc : `À gagner avec ${game.step.who.creature.name}, dans « ${game.adv.title} »`))),
      open ? h('div', { class: 'rythme-niveaux' }, RHYTHM_LEVELS.map((name, level) => {
        const stars = rhythmStars(p, game, level);
        return h('button', { class: 'btn small ghost', type: 'button', 'aria-label': `${game.name}, ${name}, ${stars} étoile${stars > 1 ? 's' : ''} sur 3`, onclick: () => navigate(`#/rhythm/${game.id}/${level}`) },
          name, h('span', { class: 'etoiles', 'aria-hidden': 'true', html: starsHTML(stars) }));
      })) : null);
  };
  app.append(
    h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour', html: BACK_ICON, onclick: () => navigate('#/home') }),
      h('h1', { style: 'font-size:1.6rem' }, 'Jeux de rythme')),
    h('section', { class: 'card chrono-intro', style: '--c:#ff7f6b' },
      h('div', { class: 'mascot-svg', html: companionSVG(p, { mood: 'happy', size: '100%' }) }),
      h('div', {},
        h('p', { style: 'margin:0 0 6px;font-weight:800' }, fr('Écoute l’exemple, puis joue : la musique tourne, entre quand tu veux !')),
        h('p', { class: 'muted rythme-legende', style: 'margin:0' }, 'Sous le rythme, une ligne montre où tes coups tombent : ',
          h('span', {}, h('b', { class: 'juste' }), ' pile'), h('span', {}, h('b', { class: 'presque' }), ' presque'), h('span', {}, h('b', { class: 'trop' }), ' en trop')))),
    h('div', { class: 'rythme-jeux' }, RHYTHM_GAMES.map(card)),
    h('h2', { class: 'rythme-titre' }, 'Rythmes de voyage'),
    h('p', { class: 'muted', style: 'margin:0' }, 'Les rythmes appris en aventure se rejouent ici, à trois vitesses.'),
    h('div', { class: 'rythme-jeux' }, [...TRAVEL_GAMES].sort((a, b) => isRhythmOpen(p, b) - isRhythmOpen(p, a)).map(card)));
}

// ---------- Partie ----------
export function runRhythm({ app, navigate, onCleanup }, { game, level }) {
  const p = store.profile;
  const timers = new Set();
  const cleanups = [];
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let keys = {};
  let mistakes = 0;
  let earned = 0;

  const face = h('div', { class: 'mascot-svg' });
  const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const panel = h('div', { class: 'ex-play' });
  const setMood = (mood = 'idle', anim = '') => {
    face.innerHTML = companionSVG(p, { mood, size: '100%' });
    face.className = 'mascot-svg';
    if (anim) animate(face, `anim-${anim}`); else if (mood === 'idle') face.classList.add('idle-bob');
  };
  const say = (s) => { bubble.textContent = fr(typeof s === 'function' ? s(p) : s); animate(bubble, 'pop'); };
  const main = h('div', { class: 'ex-main' }, h('div', { class: 'ex-mascot' }, bubble, face), h('div', { class: 'ex-play' }, dots, panel));
  app.append(h('section', { class: 'ex rythme-partie', style: `--c:${game.color}` },
    h('header', { class: 'ex-top' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour au choix du jeu', title: 'Retour au choix du jeu', html: BACK_ICON, onclick: () => navigate('#/rhythm') }),
      h('div', { class: 'ex-title' }, h('h2', {}, game.name), h('div', { class: 'ex-level' }, `Jeux de rythme · ${RHYTHM_LEVELS[level]}`)),
      h('span', { class: 'etoiles', title: 'Tes étoiles à ce niveau', html: starsHTML(rhythmStars(p, game, level)) })),
    main));

  function onKey(e) {
    if (e.target.matches?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    const fn = keys[e.key] || keys[e.code];
    if (fn && !(e.key === 'Enter' && e.target.closest?.('button'))) { e.preventDefault(); fn(e); return; }
    if (digitOf(e)) { const b = panel.querySelectorAll('.answer')[digitOf(e) - 1]; if (b && !e.repeat) { e.preventDefault(); b.click(); } }
  }
  window.addEventListener('keydown', onKey);
  const clean = () => { timers.forEach(clearTimeout); timers.clear(); cleanups.splice(0).forEach((fn) => fn()); };
  onCleanup(() => { clean(); window.removeEventListener('keydown', onKey); });

  setMood();
  say(game.challenge.start || 'On y va ensemble !');
  CHALLENGES[game.challenge.type]({
    panel, say, mood: setMood, later, profile: p, state: {}, secondary: p.settings.secondary || 'en', color: game.color,
    key: (k, fn) => { keys[k] = fn; },
    onCleanup: (fn) => cleanups.push(fn),
    good(message, errors = 0) {
      mistakes += errors;
      earned++;
      p.notes++;
      store.save();
      sfxGood();
      setMood('happy', 'jump');
      say(message || pick(GOOD));
    },
    bad(hint) {
      sfxBad();
      setMood('wow');
      say(hint);
      later(() => setMood(), 2600);
    },
    progress(done, total) { dots.replaceChildren(...Array.from({ length: total }, (_, i) => h('span', { class: i < done ? 'good' : i === done ? 'current' : '' }))); },
    done: finish,
  }, game.challenge, level);

  function finish() {
    clean();
    stopMusic();
    touchStreak(p);
    const r = recordRhythm(p, game, level, mistakes);
    store.save();
    if (r.stars === 3) { sfxLevelUp(); confetti(80); } else if (r.better) { sfxLevelUp(); confetti(35); } else sfxPop();
    const again = () => navigate(`#/rhythm/${game.id}/${level}`);
    const up = r.stars === 3 && level + 1 < RHYTHM_LEVELS.length ? () => navigate(`#/rhythm/${game.id}/${level + 1}`) : null;
    keys = { Enter: up || again };
    main.replaceWith(h('div', { class: 'summary card', style: `--c:${game.color}` },
      h('div', { class: 'mascot-svg idle-bob', html: companionSVG(p, { mood: 'happy', size: '100%' }) }),
      h('h2', {}, fr(r.stars === 3 ? 'Un vrai métronome !' : r.stars === 2 ? 'Ça tourne bien !' : 'Jusqu’au bout, bravo !')),
      h('div', { class: 'stars', 'aria-label': `${r.stars} étoiles sur 3`, html: starsHTML(r.stars) }),
      h('div', { class: 'summary-row' },
        h('span', { class: 'chip notes' }, `+${earned} ♪`),
        r.bonus ? h('span', { class: 'chip' }, `Mieux que la dernière fois : +${r.bonus} ♪`) : null),
      r.stars < 3 ? h('p', { class: 'muted', style: 'margin:0;max-width:440px' }, 'Écoute un tour ou deux avant d’entrer : ton oreille prépare tes mains.') : null,
      h('div', { class: 'summary-row' },
        up ? h('button', { class: 'btn big', type: 'button', onclick: up }, `Niveau « ${RHYTHM_LEVELS[level + 1]} »`) : null,
        h('button', { class: `btn big${up ? ' ghost' : ''}`, type: 'button', onclick: again }, 'Rejouer'),
        h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate('#/rhythm') }, 'Autre jeu'),
        h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate('#/home') }, 'Menu'))));
  }
}
