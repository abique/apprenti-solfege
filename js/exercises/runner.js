// Moteur commun des exercices : une partie = 10 questions, retour immédiat, montée de niveau.
import { store, touchStreak } from '../storage.js';
import { getTrack, record, recordPractice, unlockedLevels, medalTier, levelProgress, MEDALS } from '../adaptive.js';
import { ACCESSORIES } from '../avatars.js';
import { companionSVG, companionName, celebrateEvolution, evolutionPending, evolutionText, powerOf } from '../companion.js';
import { sfxGood, sfxBad, sfxLevelUp, stopAll } from '../audio.js';
import { h, fr, pick, animate, confetti, modal, toast, medalSVG, starsHTML, progressBar, BACK_ICON, fromHTML } from '../ui.js';

export const ROUND = 10;

const GOOD = ['Bravo !', 'Super !', 'すごい！ Sugoi !', 'Parfait !', 'やったね！ Yatta !', 'Génial !', 'じょうず！ Jōzu !', 'Magnifique !', 'Trop fort !', 'Oui !'];
const BAD = ['Presque !', 'Pas grave, on continue !', 'がんばって！ Ganbatte !', 'Oups ! Regarde la bonne réponse.', 'ドンマイ！ Donmai !', 'La prochaine sera la bonne !'];

/**
 * Fenêtre « Choisis ton niveau » : les niveaux déjà atteints peuvent être rejoués, les suivants restent à débloquer.
 * @param {number} current niveau en train d'être joué
 */
function openLevelPicker(profile, cat, current, navigate) {
  const track = getTrack(profile, cat.id);
  const unlocked = unlockedLevels(profile, cat);
  const rows = cat.levels.map((level, i) => {
    const locked = i > unlocked;
    const own = i === track.level;
    return h('button', {
      type: 'button', class: `chrono-level${locked ? ' locked' : ''}${i === current ? ' current' : ''}`, disabled: locked,
      'aria-current': i === current ? 'true' : null,
      onclick: (e) => {
        // Le niveau en cours : on ferme simplement, sans recommencer la partie.
        if (i === current) e.currentTarget.closest('.modal').querySelector('.modal-actions .btn').click();
        else navigate(own ? `#/play/${cat.id}` : `#/play/${cat.id}/${i}`);
      },
    },
    h('span', { class: 'chrono-level-num' }, String(i + 1)),
    h('span', { class: 'chrono-level-name' }, level.name,
      h('small', {}, locked ? '🔒 à débloquer' : own ? '⭐ ton niveau' : '✓ pour s’entraîner')));
  });
  modal({
    title: 'Choisis ton niveau',
    body: h('div', { class: 'level-picker', style: `--c:${cat.color}` },
      h('p', {}, 'Tu peux revenir t’entraîner sur un niveau plus facile. Ton niveau, tes médailles et ton compagnon ne changent pas.'),
      h('div', { class: 'chrono-levels' }, rows)),
    actions: [{ label: 'Fermer', value: null, cls: 'ghost' }],
  });
}

/** @param {number|null} practice niveau d'entraînement choisi, ou null pour jouer à son niveau (qui s'adapte) */
export function runExercise(ctx, cat, practice = null) {
  const { app, navigate, onCleanup } = ctx;
  const profile = store.profile;
  const track = getTrack(profile, cat.id);
  const secondary = profile.settings.secondary || 'en';
  const notesAtStart = profile.notes;
  const recent = [];
  let index = 0;
  let score = 0;
  let answered = false;
  let disposed = false;
  let qCleanups = [];
  let keyMap = {};
  let continueFn = null;
  let autoTimer = 0;
  let lastLevelShown = -1;
  const currentLevel = () => practice ?? track.level;
  const pickLevel = () => openLevelPicker(profile, cat, currentLevel(), navigate);

  // ---- Construction de l'écran ----
  const dots = h('div', { class: 'dots', 'aria-hidden': 'true' }, Array.from({ length: ROUND }, () => h('span')));
  // Au tout premier niveau, il n'y a rien à choisir : simple texte.
  const levelLabel = unlockedLevels(profile, cat) > 0
    ? h('button', { class: 'ex-level level-btn', type: 'button', title: 'Choisir un autre niveau', onclick: pickLevel })
    : h('div', { class: 'ex-level' });
  const medalBox = h('div', { class: 'ex-medal' });
  const top = h('header', { class: 'ex-top' },
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour au menu', title: 'Retour au menu', html: BACK_ICON, onclick: () => navigate('#/home') }),
    h('div', { class: 'ex-title' }, h('h2', {}, cat.title), levelLabel),
    dots, medalBox);
  const mascotSvg = h('div', { class: 'mascot-svg' });
  const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const mascot = h('div', { class: 'ex-mascot' }, bubble, mascotSvg);
  const stage = h('div', { class: 'ex-stage card' });
  const tools = h('div', { class: 'ex-tools' });
  const answers = h('div', { class: 'ex-answers' });
  const footer = h('div', { class: 'ex-footer' });
  const play = h('div', { class: 'ex-play' }, stage, tools, answers, footer);
  const main = h('div', { class: 'ex-main' }, mascot, play);
  const screen = h('section', { class: 'ex', style: `--c:${cat.color}` }, top, main);
  app.append(screen);

  function setMood(mood = 'idle', anim = '') {
    mascotSvg.innerHTML = companionSVG(profile, { mood, size: '100%' });
    mascotSvg.className = 'mascot-svg';
    if (anim) animate(mascotSvg, `anim-${anim}`);
    else if (mood === 'idle') mascotSvg.classList.add('idle-bob');
  }
  function say(text) {
    bubble.textContent = fr(text);
    animate(bubble, 'pop');
  }

  function updateHeader() {
    const n = currentLevel();
    levelLabel.textContent = `${practice === null ? '' : '🌱 Entraînement · '}Niveau ${n + 1}/${cat.levels.length} · ${cat.levels[n].name}`;
    medalBox.innerHTML = medalSVG(medalTier(track, cat.levels.length), 40);
    [...dots.children].forEach((d, i) => d.classList.toggle('current', i === index));
  }

  // ---- Clavier ----
  function onKey(e) {
    if (e.target.matches?.('input, textarea, select')) return;
    if (e.key === 'Enter' && continueFn) { e.preventDefault(); continueFn(); return; }
    if (/^[1-9]$/.test(e.key)) {
      const btn = answers.querySelectorAll('.answer')[Number(e.key) - 1];
      if (btn && !answered) { e.preventDefault(); btn.click(); }
      return;
    }
    const fn = keyMap[e.key] || keyMap[e.code];
    if (fn) { e.preventDefault(); fn(e); }
  }
  window.addEventListener('keydown', onKey);

  function cleanupQuestion() {
    clearTimeout(autoTimer);
    for (const fn of qCleanups.splice(0)) { try { fn(); } catch (err) { console.error(err); } }
    keyMap = {};
    continueFn = null;
  }

  onCleanup(() => {
    disposed = true;
    cleanupQuestion();
    window.removeEventListener('keydown', onKey);
    cat.dispose?.();
    stopAll();
  });

  // ---- Déroulement ----
  function makeApi(q, level) {
    return {
      stage, tools, answers, footer, level, profile, secondary,
      levelIndex: currentLevel(),
      answer: (correct) => onAnswer(q, correct),
      isAnswered: () => answered,
      // L'enfant explore la correction : on n'enchaîne plus tout seul, il clique sur « Continuer ».
      stay: () => clearTimeout(autoTimer),
      onCleanup: (fn) => qCleanups.push(fn),
      key: (k, fn) => { keyMap[k] = fn; },
      mood: setMood,
      say,
    };
  }

  function next() {
    if (disposed) return;
    cleanupQuestion();
    // Coupe proprement tout ce qui sonne encore (accord, arpège programmé, réverbération…).
    stopAll();
    stage.replaceChildren();
    tools.replaceChildren();
    answers.replaceChildren();
    answers.className = 'ex-answers';
    footer.replaceChildren();
    if (index >= ROUND) return summary();

    updateHeader();
    answered = false;
    const level = cat.levels[currentLevel()];
    const q = cat.makeQuestion(level, track, recent);
    recent.push(q.key);
    if (recent.length > 6) recent.shift();
    setMood('idle');
    if (lastLevelShown !== currentLevel() && level.tip) say(level.tip);
    else say(typeof cat.ask === 'function' ? cat.ask(q, level) : cat.ask);
    lastLevelShown = currentLevel();
    cat.present(q, makeApi(q, level));
  }

  function showContinue(fn, label = 'Continuer') {
    continueFn = () => { continueFn = null; fn(); };
    footer.replaceChildren(h('button', { class: 'btn big', type: 'button', onclick: () => continueFn?.() },
      label, h('span', { class: 'kbd-hint muted', style: 'color:#fff;opacity:.8;font-size:.8rem' }, '⏎')));
  }

  function onAnswer(q, correct) {
    if (answered || disposed) return;
    answered = true;
    answers.classList.add('answers-locked');
    const tierBefore = medalTier(track, cat.levels.length);
    const event = practice === null ? record(track, q.key, correct, cat.levels.length) : recordPractice(track, q.key, correct);
    dots.children[index]?.classList.remove('current');
    dots.children[index]?.classList.add(correct ? 'good' : 'bad');
    if (correct) {
      score++;
      profile.notes += 1;
      sfxGood();
      setMood('happy', 'jump');
      say(pick(GOOD));
    } else {
      sfxBad();
      setMood('sad', 'shake');
      say(pick(BAD));
    }
    store.save();
    index++;

    const proceed = async () => {
      clearTimeout(autoTimer);
      continueFn = null;
      if (event) await showLevelEvent(event, tierBefore);
      next();
    };
    showContinue(proceed, index >= ROUND ? 'Voir mon score' : 'Continuer');
    if (correct && !event) autoTimer = setTimeout(proceed, cat.autoDelay ?? 1500);
  }

  async function showLevelEvent(event, tierBefore) {
    if (disposed) return;
    const tier = medalTier(track, cat.levels.length);
    const level = cat.levels[track.level];
    if (event === 'down') {
      toast(`On révise un peu : niveau ${track.level + 1} · ${level.name} 💪`);
      return;
    }
    sfxLevelUp();
    confetti();
    const newMedal = tier > tierBefore;
    const body = h('div', { class: 'row', style: 'flex-direction:column;gap:10px' },
      h('div', { class: 'row', style: 'justify-content:center;flex-wrap:nowrap' },
        newMedal ? h('div', { class: 'big-medal', html: medalSVG(tier, 110) }) : null,
        h('div', { class: 'mascot-svg', style: 'max-width:130px', html: companionSVG(profile, { mood: 'happy', size: '100%' }) })),
      newMedal ? h('p', { style: 'font-size:1.2rem;font-weight:800' }, `Nouvelle médaille : ${MEDALS[tier].name} !`) : null,
      newMedal ? h('p', {}, tierBefore === 0
        ? `${companionName(profile)} gagne un pouvoir : ${powerOf(cat.id).name} ✨`
        : `Le pouvoir de ${companionName(profile)} grandit : ${powerOf(cat.id).name} ✨`) : null,
      event === 'mastered'
        ? h('p', {}, `Tu maîtrises tous les niveaux de « ${cat.title} » ! Tu peux continuer à t'entraîner pour garder la forme.`)
        : h('p', {}, h('strong', {}, `Niveau ${track.level + 1} : ${level.name}`), level.tip ? h('br') : null, level.tip || ''),
      h('p', { class: 'muted' }, evolutionPending(profile) ? `${companionName(profile)} a quelque chose à te montrer…` : evolutionText(profile)));
    await modal({
      title: event === 'mastered' ? 'Incroyable ! 🏆' : 'Niveau suivant ! ✨',
      body,
      actions: [{ label: 'Super, on continue !', value: true }],
      dismissable: false,
    });
    await celebrateEvolution(profile);
    lastLevelShown = track.level;
  }

  function summary() {
    stopAll();
    track.rounds++;
    if (practice === null) track.history = [...(track.history || []), score].slice(-30); // seulement les parties à son niveau
    touchStreak(profile);
    const stars = score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0;
    const bonus = stars === 3 && practice === null; // le bonus récompense les parties à son niveau
    if (bonus) profile.notes += 3;
    store.save();
    updateHeader();
    const earned = profile.notes - notesAtStart;
    const unlocked = ACCESSORIES.filter((a) => a.need > notesAtStart && a.need <= profile.notes);

    if (stars >= 2) confetti(stars === 3 ? 90 : 40);
    const tier = medalTier(track, cat.levels.length);
    const level = cat.levels[currentLevel()];
    const again = practice === null ? `#/play/${cat.id}` : `#/play/${cat.id}/${practice}`;
    const title = stars === 3 ? 'Fantastique ! 🌟' : stars === 2 ? 'Très bien ! 🎉' : stars === 1 ? 'Bien joué ! 👍' : 'On s’entraîne encore ? 💪';

    const card = h('div', { class: 'summary card' },
      h('div', { class: 'mascot-svg idle-bob', html: companionSVG(profile, { mood: stars ? 'happy' : 'idle', size: '100%' }) }),
      h('h2', {}, title),
      h('div', { class: 'stars', html: starsHTML(stars) }),
      h('div', { class: 'summary-score' }, String(score), h('small', {}, ` / ${ROUND}`)),
      h('div', { class: 'summary-row' },
        h('span', { class: 'chip notes' }, `+${earned} ♪`),
        bonus ? h('span', { class: 'chip' }, 'Bonus 3 étoiles : +3 ♪') : null),
      h('div', { class: 'summary-row', style: `--c:${cat.color};width:100%;max-width:420px` },
        h('div', { html: medalSVG(tier, 48) }),
        h('div', { style: 'flex:1;text-align:left' },
          h('div', { class: 'cat-level' }, `${practice === null ? '' : 'Entraînement · '}Niveau ${currentLevel() + 1}/${cat.levels.length} · ${level.name}`),
          practice === null
            ? progressBar(track.mastered ? 1 : levelProgress(track), 'Progression vers le niveau suivant')
            : h('div', { class: 'muted' }, `Ton niveau ${track.level + 1} t’attend quand tu veux !`))),
      unlocked.map((a) => h('div', { class: 'unlock' },
        fromHTML(companionSVG(profile, { accessory: a.id, mood: 'happy', size: 64 })),
        `Nouvelle tenue débloquée : ${a.name} !`)),
      h('div', { class: 'summary-row' },
        h('button', { class: 'btn big', type: 'button', onclick: () => navigate(again) }, 'Encore une partie !'),
        practice !== null ? h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate(`#/play/${cat.id}`) }, 'Revenir à mon niveau') : null,
        practice === null && unlockedLevels(profile, cat) > 0 ? h('button', { class: 'btn ghost big', type: 'button', onclick: pickLevel }, 'Choisir un niveau') : null,
        h('button', { class: 'btn ghost big', type: 'button', onclick: () => navigate('#/home') }, 'Menu')),
    );
    main.replaceWith(card);
    dots.remove();
    keyMap = {};
    continueFn = () => navigate(again);
    card.querySelector('.btn')?.focus({ preventScroll: true });
  }

  // ---- Démarrage ----
  (async () => {
    updateHeader();
    setMood('idle');
    if (cat.init) {
      const ok = await cat.init({ stage, tools, answers, footer, profile, say, mood: setMood, navigate });
      if (!ok || disposed) return;
    }
    next();
  })();
}
