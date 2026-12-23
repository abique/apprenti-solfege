// Mode aventure : liste des aventures, carte du voyage, et déroulé d'une étape
// (Rencontre → Découverte → Défi → Souvenir). Tout le contenu vient des fichiers de js/adventures/.
import { store, touchStreak } from '../storage.js';
import { ACCESSORIES, creatureSVG } from '../avatars.js';
import { getTrack } from '../adaptive.js';
import { CATEGORIES } from '../exercises/index.js';
import { ADVENTURES, COMING, adventureState, canEnter, completeStep, currentStep, isStepDone } from '../adventures/index.js';
import { CHALLENGES, notePads, recipeScore } from '../adventures/challenges.js';
import { playScore } from '../adventures/score.js';
import { startAmbience } from '../ambience.js';
import { ambientSpec } from '../ambientMusic.js';
import { companionName, companionSVG } from '../companion.js';
import { memoryGifts } from '../memory.js';
import { setInstrument, sfxBad, sfxGood, sfxLevelUp, sfxPop, stopMusic } from '../audio.js';
import { h, fr, digitOf, pick, animate, confetti, progressBar, iconButton, BACK_ICON } from '../ui.js';

const PHASES = [['story', 'Rencontre'], ['discover', 'Découverte'], ['challenge', 'Défi'], ['souvenir', 'Souvenir']];
const GOOD = ['Bravo !', 'Super !', 'Oui !', 'すごい！ Sugoi !', 'Parfait !', 'Génial !', 'やったね！ Yatta !'];

/** Dernière étape visitée : le compagnon part de là quand on revient sur la carte. */
const lastSpot = new Map();
const spotKey = (adv) => `${store.profile.id}/${adv.id}`;

const backButton = (label, onclick) => h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, title: label, html: BACK_ICON, onclick });

/** 0, 1 ou 2 d'après le niveau de l'enfant dans l'exercice proche du défi. */
function challengeLevel(profile, spec) {
  const cat = CATEGORIES.find((c) => c.id === spec.skill);
  if (!cat) return 0;
  return Math.min(2, Math.floor((getTrack(profile, cat.id).level / cat.levels.length) * 3));
}

/** Ambiance d'une étape (bruits du lieu et musique), avec son bouton pour la couper (choix gardé sur l'appareil). */
function ambienceControl(adv, step, onCleanup) {
  let amb = null;
  let ducked = false;
  let scene = 'musique';
  let back = 0;
  const btn = iconButton('', '', () => {
    store.device.ambience = !store.device.ambience;
    store.saveDevice();
    apply();
  });
  function apply() {
    const on = store.device.ambience;
    if (on && !amb) { amb = startAmbience(step.ambience, ambientSpec(adv, step)); amb.scene(scene); amb.duck(ducked); }
    if (!on && amb) { amb.stop(); amb = null; }
    btn.textContent = on ? '🍃' : '🔇';
    btn.title = on ? 'Couper l’ambiance' : 'Écouter l’ambiance';
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', String(on));
  }
  apply();
  onCleanup(() => { clearTimeout(back); amb?.stop(); });
  return {
    btn,
    duck(on) { clearTimeout(back); ducked = on; amb?.duck(on); },
    /** Silence pendant un morceau de `seconds` secondes, puis l'ambiance revient. */
    hush(seconds) { this.duck(true); back = setTimeout(() => this.duck(false), seconds * 1000 + 1500); },
    /** Ce qu'on entend : 'musique', 'nature' (les bruits seulement) ou 'silence'. */
    scene(name) { scene = name; amb?.scene(name); },
  };
}

// ---------- Liste ----------
export function renderAdventures({ app, navigate }) {
  const p = store.profile;
  const cards = ADVENTURES.map((adv) => {
    const n = adventureState(p, adv).done.length;
    return h('button', { class: 'cat-card adv-card', type: 'button', style: `--c:${adv.color}`, onclick: () => navigate(`#/adventure/${adv.id}`) },
      h('div', { class: `adv-card-art${n === adv.steps.length ? ' finished' : ''}`, html: adv.map }),
      h('div', { class: 'cat-title' }, adv.title),
      h('div', { class: 'cat-sub' }, adv.subtitle),
      h('div', { class: 'cat-foot' },
        h('div', { class: 'cat-level' }, n === adv.steps.length ? 'Terminée ! 🏆' : n ? `${n} étape${n > 1 ? 's' : ''} sur ${adv.steps.length}` : 'Prêt pour le départ ?'),
        progressBar(n / adv.steps.length, 'Étapes de l’aventure')));
  });
  app.append(
    h('div', { class: 'topbar' }, backButton('Retour au menu', () => navigate('#/home')), h('h1', { style: 'font-size:1.6rem' }, 'Aventures')),
    h('div', { class: 'adv-list' }, cards),
    ...(COMING.length ? [
      h('h2', { class: 'adv-soon-title' }, 'Bientôt…'),
      h('div', { class: 'adv-soon' }, COMING.map((c) => h('div', { class: 'adv-soon-card' }, h('span', { 'aria-hidden': 'true' }, c.emoji), c.title))),
    ] : []));
}

// ---------- Carte ----------
export function renderAdventureMap({ app, navigate, onCleanup }, adv) {
  const p = store.profile;
  const friend = companionName(p);
  const text = (s) => s.replaceAll('{ami}', friend);
  const now = currentStep(p, adv);
  const state = adventureState(p, adv);
  let selected = now || adv.steps.at(-1);
  const enter = (step) => navigate(`#/adventure/${adv.id}/${step.id}`);

  const token = h('div', { class: 'adv-token', 'aria-hidden': 'true' }, h('div', { class: 'idle-bob', html: companionSVG(p, { mood: 'happy', size: '100%' }) }));
  const moveToken = (step) => { token.style.left = `${step.pos[0]}%`; token.style.top = `${step.pos[1]}%`; };
  const nodes = adv.steps.map((step, i) => {
    const done = isStepDone(p, adv, step);
    const open = canEnter(p, adv, step);
    return h('button', {
      class: `adv-node ${done ? 'done' : open ? 'now' : 'locked'}`, type: 'button', style: `--c:${step.color};left:${step.pos[0]}%;top:${step.pos[1]}%`,
      'aria-label': `Étape ${i + 1} : ${step.name}${done ? ' (réussie)' : open ? '' : ' (pas encore)'}`,
      onclick: () => { selected = step; sfxPop(); draw(); },
    }, done ? '✓' : String(i + 1));
  });
  const panel = h('section', { class: 'card adv-panel' });

  function draw() {
    const i = adv.steps.indexOf(selected);
    const done = isStepDone(p, adv, selected);
    const open = canEnter(p, adv, selected);
    nodes.forEach((n, k) => n.classList.toggle('selected', k === i));
    if (open) moveToken(selected);
    panel.style.setProperty('--c', selected.color);
    panel.replaceChildren(
      h('div', { class: `adv-who${open ? '' : ' mystery'}`, html: creatureSVG(selected.who.creature, { mood: 'happy', size: '100%' }) }),
      h('div', { class: 'adv-panel-text' },
        h('div', { class: 'cat-level' }, `Étape ${i + 1} sur ${adv.steps.length}${done ? ' · réussie ✓' : ''}`),
        h('h2', {}, selected.name),
        h('p', {}, open ? `Avec ${selected.who.creature.name}, ${selected.who.role}. On y découvre ${selected.learn}.` : 'Termine d’abord les étapes d’avant pour ouvrir ce chemin.'),
        open ? h('button', { class: `btn big ${done ? 'ghost' : 'good'}`, type: 'button', onclick: () => enter(selected) }, done ? 'Y retourner' : i ? 'On y va !' : 'Partir à l’aventure !') : null));
  }

  const souvenirs = adv.steps.map((step) => {
    const done = isStepDone(p, adv, step);
    return h('button', {
      class: `souvenir${done ? '' : ' empty'}`, type: 'button', disabled: !done, title: done ? `Écouter : ${step.souvenir.name}` : 'À trouver',
      onclick: () => { stopMusic(); amb.hush(playScore(step.discover.demos[step.souvenir.listen ?? 0].score)); },
    }, h('span', { html: step.souvenir.icon }), h('small', {}, done ? step.souvenir.name : '?'));
  });
  const composeSpec = adv.steps.find((s) => s.challenge.type === 'compose')?.challenge;
  const recipe = composeSpec && recipeScore(composeSpec, state.recipe);

  const mood = now ? (state.done.length ? `Prochaine étape : ${now.name}. On y va ?` : text(adv.intro)) : text(adv.outro);
  const amb = ambienceControl(adv, now || adv.steps.at(-1), onCleanup);
  app.append(
    h('div', { class: 'topbar' },
      backButton('Retour aux aventures', () => navigate('#/adventure')),
      h('h1', { style: 'font-size:1.6rem' }, adv.title),
      h('div', { class: 'spacer' }),
      h('span', { class: 'chip notes', title: 'Notes gagnées' }, `♪ ${p.notes}`), amb.btn),
    h('p', { class: 'card adv-intro' }, mood),
    h('div', { class: `adv-map${now ? '' : ' finished'}` }, h('div', { class: 'adv-map-art', html: adv.map }), nodes, token),
    panel,
    h('section', { class: 'card adv-bag' },
      h('h2', {}, adv.bag),
      h('div', { class: 'souvenirs' }, souvenirs),
      recipe ? h('button', { class: 'btn', type: 'button', onclick: () => { stopMusic(); amb.hush(playScore(recipe)); } }, adv.replayLabel) : null));

  // Le compagnon marche depuis la dernière étape visitée jusqu'à la suivante.
  moveToken(lastSpot.get(spotKey(adv)) || selected);
  void token.offsetWidth;
  draw();
  lastSpot.set(spotKey(adv), selected);

  const onKey = (e) => {
    const i = Number(e.key) - 1;
    if (adv.steps[i]) { selected = adv.steps[i]; draw(); }
    else if (e.key === 'Enter' && !e.target.closest?.('button') && canEnter(p, adv, selected)) { e.preventDefault(); enter(selected); }
  };
  window.addEventListener('keydown', onKey);
  onCleanup(() => window.removeEventListener('keydown', onKey));
}

// ---------- Étape ----------
export function renderAdventureStep({ app, navigate, onCleanup }, adv, step) {
  const p = store.profile;
  const friend = companionName(p);
  const text = (s) => s.replaceAll('{ami}', friend);
  const who = step.who.creature;
  const index = adv.steps.indexOf(step);
  const toMap = () => navigate(`#/adventure/${adv.id}`);
  const replay = isStepDone(p, adv, step);
  let reached = replay ? 2 : 0; // phases déjà ouvertes (tout, si on rejoue l'étape)
  let keyMap = {};
  let timers = new Set();
  let phaseCleanups = [];
  lastSpot.set(spotKey(adv), step);

  const amb = ambienceControl(adv, step, onCleanup);
  const chips = PHASES.map(([, label], i) => h('button', { type: 'button', class: 'adv-phase', onclick: () => { if (i <= reached && i < 3) show(i); } }, label));
  const main = h('div', { class: 'adv-main' });
  app.append(h('section', { class: 'ex adv-step', 'data-step': `${adv.id}/${step.id}`, style: `--c:${step.color}` },
    h('header', { class: 'ex-top' },
      backButton('Retour à la carte', toMap),
      h('div', { class: 'ex-title' }, h('h2', {}, step.name), h('div', { class: 'ex-level' }, `Étape ${index + 1}/${adv.steps.length} · ${step.learn}`)),
      h('nav', { class: 'adv-phases', 'aria-label': 'Déroulé de l’étape' }, chips),
      amb.btn),
    main));

  function later(fn, ms) {
    const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
    timers.add(t);
    return t;
  }
  function clearPhase() {
    timers.forEach(clearTimeout);
    timers = new Set();
    for (const fn of phaseCleanups.splice(0)) { try { fn(); } catch (e) { console.error(e); } }
    keyMap = {};
    stopMusic();
  }
  function show(i) {
    clearPhase();
    reached = Math.max(reached, i);
    chips.forEach((c, k) => {
      c.classList.toggle('on', k === i);
      c.disabled = k > reached || k === 3 || i === 3;
      if (k === i) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current');
    });
    // Rien ne doit gêner l'oreille : pas de musique quand on explore les notes, silence pendant le défi.
    amb.duck(false);
    amb.scene(['musique', 'nature', 'silence', 'musique'][i]);
    main.replaceChildren();
    [story, discover, challenge, souvenir][i]();
    window.scrollTo(0, 0);
  }
  function onKey(e) {
    if (e.target.matches?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (digitOf(e)) {
      const btn = main.querySelectorAll('.answer, .pad')[digitOf(e) - 1];
      if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
      return;
    }
    const fn = keyMap[e.key] || keyMap[e.code];
    if (fn) { e.preventDefault(); fn(e); }
  }
  window.addEventListener('keydown', onKey);
  onCleanup(() => { clearPhase(); setInstrument(null); window.removeEventListener('keydown', onKey); });

  const next = (label, fn, cls = '') => {
    keyMap.Enter = fn;
    return h('button', { class: `btn big ${cls}`, type: 'button', onclick: fn }, label);
  };
  /** Le décor, avec le personnage et le compagnon. */
  const sceneBox = (whoMood = 'happy') => h('div', { class: 'adv-scene' },
    h('div', { class: `adv-scene-art${replay ? ' reussie' : ''}`, html: step.scene }),
    h('div', { class: 'adv-actor friend idle-bob', html: companionSVG(p, { mood: 'happy', size: '100%' }) }),
    h('div', { class: 'adv-actor who idle-bob', html: creatureSVG(who, { mood: whoMood, size: '100%' }) }));

  function story() {
    let line = 0;
    const speech = h('div', { class: 'card adv-speech', 'aria-live': 'polite' });
    const footer = h('div', { class: 'ex-footer' });
    const scene = sceneBox();
    const draw = () => {
      speech.replaceChildren(h('strong', {}, who.name), h('p', {}, text(step.story[line])));
      animate(speech, 'pop-in');
      animate(scene.querySelector('.who'), 'anim-jump');
      footer.replaceChildren(next(line < step.story.length - 1 ? 'Continuer' : 'Découvrir', () => {
        line++;
        if (line < step.story.length) draw(); else show(1);
      }));
    };
    main.append(scene, speech, footer);
    draw();
  }

  function discover() {
    const d = step.discover;
    const demos = d.demos.map((demo) => {
      const b = h('button', { class: 'btn ghost', type: 'button', onclick: () => {
        stopMusic();
        droneOff();
        demos.forEach((x) => x.classList.remove('playing'));
        b.classList.add('playing');
        amb.duck(true);
        clearTimeout(demoTimer);
        demoTimer = later(() => { b.classList.remove('playing'); amb.duck(false); }, playScore(demo.score) * 1000 + 400);
      } }, `▶ ${demo.label}`);
      return b;
    });
    let demoTimer = 0;
    let drone = 0;
    const droneBtn = d.pads?.drone && h('button', { class: 'btn small ghost', type: 'button', 'aria-pressed': 'false', onclick: () => (drone ? droneOff(true) : droneOn()) }, 'Bourdon');
    // Le bourdon continue tant que le bouton est allumé : chaque note tenue recouvre un peu la suivante.
    function droneOn() {
      playScore({ pulse: 1, parts: [], drone: [{ midis: d.pads.drone, to: 6, vel: 0.7 }] });
      drone = later(droneOn, 5800);
      droneBtn.classList.replace('ghost', 'on');
      droneBtn.setAttribute('aria-pressed', 'true');
    }
    function droneOff(cut = false) {
      if (!drone) return;
      clearTimeout(drone);
      drone = 0;
      if (cut) stopMusic();
      droneBtn.classList.replace('on', 'ghost');
      droneBtn.setAttribute('aria-pressed', 'false');
    }
    const pads = d.pads && notePads({ instrument: d.pads.instrument, midis: d.pads.midis, flats: d.pads.flats, secondary: p.settings.secondary || 'en' });
    main.append(
      h('section', { class: 'card adv-lesson' },
        h('div', { class: 'adv-lesson-who', html: creatureSVG(who, { mood: 'happy', size: '100%' }) }),
        h('div', { class: 'adv-lesson-text' }, h('h2', {}, d.title), h('p', {}, text(d.text)), h('div', { class: 'ex-tools adv-demos' }, demos))),
      ...(pads ? [h('section', { class: 'card adv-try' }, h('p', { class: 'adv-ask' }, d.pads.text), droneBtn, pads.el)] : []),
      h('div', { class: 'adv-facts' },
        h('section', { class: 'card adv-fact' }, h('h3', {}, d.truthTitle || '🔎 C’est vrai !'), h('p', {}, d.truth)),
        h('section', { class: 'card adv-fact legend' }, h('h3', {}, d.legendTitle || '✨ On raconte que…'), h('p', {}, d.legend))),
      h('div', { class: 'ex-footer' }, next('Relever le défi !', () => show(2), 'good')));
  }

  function challenge() {
    const spec = step.challenge;
    const face = h('div', { class: 'mascot-svg' });
    const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
    const panel = h('div', { class: 'ex-play' });
    const dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
    const setMood = (mood = 'idle', anim = '') => {
      face.innerHTML = companionSVG(p, { mood, size: '100%' });
      face.className = 'mascot-svg';
      if (anim) animate(face, `anim-${anim}`); else if (mood === 'idle') face.classList.add('idle-bob');
    };
    const say = (s) => { bubble.textContent = fr(text(s)); animate(bubble, 'pop'); };
    main.append(h('div', { class: 'ex-main' }, h('div', { class: 'ex-mascot' }, bubble, face), h('div', { class: 'ex-play' }, dots, panel)));
    setMood();
    say(spec.start || 'On y va ensemble !');

    // L'état de l'aventure est rangé dans le profil : un défi peut y garder quelque chose (la recette).
    const state = adventureState(p, adv);
    p.adventures[adv.id] = state;
    CHALLENGES[spec.type]({
      panel, say, mood: setMood, later, profile: p, state,
      secondary: p.settings.secondary || 'en', color: step.color,
      key: (k, fn) => { keyMap[k] = fn; },
      onCleanup: (fn) => phaseCleanups.push(fn),
      good(message) {
        p.notes += 1;
        store.save();
        sfxGood();
        setMood('happy', 'jump');
        say(message || pick(GOOD));
      },
      // Une erreur ne coûte rien : un petit son, un indice, et on réessaie.
      bad(hint) {
        sfxBad();
        setMood('sad', 'shake');
        say(hint);
        later(() => setMood(), 1600);
      },
      progress(done, total) {
        dots.replaceChildren(...Array.from({ length: total }, (_, i) => h('span', { class: i < done ? 'good' : i === done ? 'current' : '' })));
      },
      done: () => show(3),
    }, spec, challengeLevel(p, spec));
  }

  function souvenir() {
    const { first, finished, bonus } = completeStep(p, adv, step);
    touchStreak(p);
    store.save();
    sfxLevelUp();
    confetti(finished ? 140 : 70);
    const reward = finished && adv.reward;
    const outfit = reward && ACCESSORIES.find((a) => a.id === reward.accessory);
    const nextStep = currentStep(p, adv);
    const gifts = memoryGifts(adv.id, step.id);
    main.append(sceneBox(),
      h('section', { class: 'card adv-award' },
        h('p', { class: 'adv-win' }, h('strong', {}, `${who.name} : `), `« ${text(step.win)} »`),
        h('div', { class: 'adv-prize', html: step.souvenir.icon }),
        h('h2', {}, first ? `Tu as gagné : ${step.souvenir.name.charAt(0).toLowerCase()}${step.souvenir.name.slice(1)} !` : step.souvenir.name),
        h('p', {}, step.souvenir.text),
        bonus ? h('span', { class: 'chip notes' }, `+${bonus} ♪`) : null,
        first && gifts.length ? h('p', { class: 'muted' }, `🎁 Nouveau dans la Mémoire musicale : ${gifts.join(', ')}`) : null,
        outfit ? h('div', { class: 'adv-reward' },
          h('div', { class: 'mascot-svg', html: companionSVG(p, { accessory: outfit.id, mood: 'happy', size: '100%' }) }),
          h('div', {}, h('h3', {}, `Nouvelle tenue : ${reward.name}`), h('p', {}, text(reward.text)),
            h('button', { class: 'btn', type: 'button', onclick: (e) => {
              p.accessory = outfit.id;
              store.save();
              sfxPop();
              e.currentTarget.textContent = 'C’est mis ! ✓';
              e.currentTarget.disabled = true;
              main.querySelector('.friend').innerHTML = companionSVG(p, { mood: 'happy', size: '100%' });
            } }, 'Le porter tout de suite'))) : null,
        h('div', { class: 'row', style: 'justify-content:center' }, next(first && nextStep ? 'Continuer le voyage' : 'Retour à la carte', toMap, 'good'))));
  }

  show(0);
}
