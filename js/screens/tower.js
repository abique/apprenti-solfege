// La tour du savoir : la tour qui grandit, ses salles, les épreuves, le sommet, la visite guidée, le diplôme et les mots.
import { store, touchStreak } from '../storage.js';
import { ACCESSORIES } from '../avatars.js';
import { companionName, companionSVG } from '../companion.js';
import { setInstrument, sfxBad, sfxGood, sfxLevelUp, sfxPop, stopMusic } from '../audio.js';
import { playScore } from '../adventures/score.js';
import { h, fr, digitOf, pick, shuffle, animate, confetti, modal, progressBar, BACK_ICON } from '../ui.js';
import { FLOORS, FLOOR_BY_ID, GLOSSARY, QUARTERS, WINDOW_COUNT } from '../tower/index.js';
import { DOOR, FANFARE, RIDDLES, RIDDLE_BY_ID } from '../tower/riddles.js';
import { colimaSVG } from '../tower/colima.js';
import { makeRoll } from '../tower/roll.js';
import { renderQuestion } from '../tower/questions.js';
import { TOYS } from '../tower/toys.js';
import { doorOpen, finishTower, FLOOR_COUNT, gild, goodLeft, height, isBuilt, isGold, isLit, litCount, rightAnswer, solveRiddle, summitOpen, TOWER_HAT, towerOf } from '../tower/state.js';

const GOOD = ['Bravo !', 'Oui !', 'Exactement !', 'Quelle oreille !', 'すごい！ Sugoi !', 'C’est ça !', 'やったね！ Yatta !'];
const button = (label, onclick, cls = '') => h('button', { class: `btn ${cls}`, type: 'button', onclick }, label);
const backButton = (label, onclick) => h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, title: label, html: BACK_ICON, onclick });
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
/** « Un *mot* important » → le mot en couleur. */
const rich = (text) => text.split('*').map((s, i) => (i % 2 ? h('strong', {}, s) : s));

const windows = (p, floor) => h('span', { class: 'fenetres', 'aria-hidden': 'true' }, floor.savoirs.map((s) => h('i', { class: isLit(p, floor, s) ? 'allumee' : '' })));

/** L'étage qu'on vient de gagner : il tombe sur la tour quand on y revient. */
let justBuilt = null;

/** Ce que partagent tous les écrans : minuteries, clavier, nettoyage. */
function room({ app, onCleanup }, { cls = '', color = '#8f78f5', back, backLabel, title, sub = '', extra = [] }) {
  const timers = new Set();
  const keys = {};
  const cleanups = [];
  const main = h('div', { class: 'adv-main' });
  app.append(h('section', { class: `ex tour ${cls}`, style: `--c:${color}` },
    h('header', { class: 'ex-top' }, backButton(backLabel, back),
      h('div', { class: 'ex-title' }, h('h2', {}, title), sub ? h('div', { class: 'ex-level' }, sub) : null),
      h('div', { class: 'spacer' }), extra),
    main));
  const onKey = (e) => {
    if (e.target.matches?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (digitOf(e)) {
      const btn = main.querySelectorAll('.tour-reponses .answer, .tour-pieces .answer, .pad')[digitOf(e) - 1];
      if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
      return;
    }
    const fn = keys[e.key] || keys[e.code];
    if (fn && !(e.key === 'Enter' && e.target.closest?.('button'))) { e.preventDefault(); fn(e); }
  };
  window.addEventListener('keydown', onKey);
  onCleanup(() => {
    timers.forEach(clearTimeout);
    cleanups.forEach((fn) => fn());
    window.removeEventListener('keydown', onKey);
    setInstrument(null);
    stopMusic();
  });
  return {
    main,
    keys,
    later(fn, ms) { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; },
    onCleanup: (fn) => cleanups.push(fn),
  };
}

/** Colima, sa bulle, et le compagnon de l'enfant à côté. */
function guide() {
  const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const face = h('div', { class: 'mascot-svg' });
  const draw = (mood = 'idle', anim = '') => {
    face.innerHTML = colimaSVG({ mood, size: '100%' });
    face.className = 'mascot-svg';
    if (anim) animate(face, `anim-${anim}`); else face.classList.add('idle-bob');
  };
  draw();
  return { el: h('div', { class: 'ex-mascot' }, bubble, face), mood: draw, say(...content) { bubble.replaceChildren(...content.map((c) => (typeof c === 'string' ? fr(c) : c))); animate(bubble, 'pop'); } };
}

/** Un dessin de la musique, avec un bouton par extrait. */
function demosBlock(demos, { secondary }) {
  const roll = makeRoll({ secondary });
  const buttons = demos.map((d) => {
    const b = button(`▶ ${d.label}`, () => {
      const again = b.classList.contains('playing');
      buttons.forEach((x) => x.classList.remove('playing'));
      if (again) { roll.stop(); stopMusic(); return; }
      b.classList.add('playing');
      roll.play(d.score, () => b.classList.remove('playing'));
    }, 'ghost');
    return b;
  });
  const el = h('section', { class: 'card tour-ecoute' }, h('h3', {}, '👂 Écoute'), h('div', { class: 'ex-tools adv-demos' }, buttons), roll.el);
  requestAnimationFrame(() => roll.show(demos[0].score));
  return { el, stop: roll.stop };
}

// ---------- La tour ----------
/** Le dessin de la tour : les étages dans l'ordre où l'enfant les a gagnés, son compagnon tout en haut. */
function towerPicture(p, { onPick, fresh = null } = {}) {
  const t = towerOf(p);
  const n = t.floors.length;
  const sky = t.done ? 'fete' : n >= 13 ? 'nuit' : n >= 9 ? 'soir' : n >= 5 ? 'dore' : 'jour';
  const floors = t.floors.map((id, i) => {
    const f = FLOOR_BY_ID[id];
    if (!f) return null;
    return h(onPick ? 'button' : 'div', {
      class: `tour-etage${isGold(p, f) ? ' dore' : ''}${id === fresh ? ' tombe' : ''}`, style: `--c:${f.color};--i:${i}`,
      ...(onPick && { type: 'button', title: f.name, 'aria-label': `Étage ${i + 1} : ${f.name}${isGold(p, f) ? ' (doré)' : ''}`, onclick: () => onPick(f) }),
    }, h('span', { class: 'tour-nom' }, f.short), windows(p, f));
  });
  return h('div', { class: `tour-ciel ${sky}`, style: `--n:${n}`, role: 'group', 'aria-label': n ? `Ta tour : ${plural(n, 'étage')}` : 'Ta tour n’a pas encore d’étage' },
    h('div', { class: 'tour-astres', 'aria-hidden': 'true' }, Array.from({ length: 14 }, (_, i) => h('i', { style: `left:${(i * 37) % 97}%;top:${(i * 23) % 60}%;--d:${(i % 5) * 0.4}s` }))),
    h('div', { class: 'tour-nuage a', 'aria-hidden': 'true' }), h('div', { class: 'tour-nuage b', 'aria-hidden': 'true' }),
    h('div', { class: 'tour-pile' },
      h('div', { class: 'tour-base', 'aria-hidden': 'true' }, h('i', {})),
      floors,
      t.done ? h('div', { class: 'tour-dome', 'aria-hidden': 'true' }) : null,
      h('div', { class: `tour-ami${fresh ? ' saute' : ''}`, 'aria-hidden': 'true' }, h('div', { class: 'idle-bob', html: companionSVG(p, { mood: 'happy', size: '100%' }) }))),
    h('div', { class: 'tour-sol', 'aria-hidden': 'true' }));
}

export function renderTower({ app, navigate, onCleanup }) {
  const p = store.profile;
  const t = towerOf(p);
  const n = t.floors.length;
  const lit = Object.keys(t.lit).length;
  const fresh = justBuilt;
  justBuilt = null;
  const goFloor = (f) => navigate(`#/tower/${f.id}`);
  const text = t.done ? `Ta tour est terminée, ${p.name}. Fais-la visiter à tes parents : c’est toi, le guide !`
    : summitOpen(p) ? 'Les seize étages sont là ! Le sommet est ouvert : huit énigmes t’attendent.'
      : fresh ? pick(['Un étage de plus ! Regarde comme on voit loin, d’ici.', 'Et hop, bien posé ! La tour grandit.', 'Celui-là est solide. On continue ?'])
        : !n && !lit ? 'Bonjour ! Je suis Colima, l’architecte. Toutes les salles sont ouvertes : entre où tu veux, lis, écoute. Quand tu sauras répondre aux questions, l’étage viendra se poser sur ta tour !'
          : pick(['Par quelle salle veux-tu commencer aujourd’hui ?', 'Les étages se posent dans l’ordre que tu choisis. Ta tour ne ressemblera à aucune autre !', 'Une fenêtre allumée, c’est une chose que tu sais pour toujours.', 'Tu peux tout lire, même sans répondre aux questions.']);

  const summit = h('button', { class: `tour-sommet${summitOpen(p) ? ' ouvert' : ''}${t.done ? ' fini' : ''}`, type: 'button', onclick: () => {
    if (summitOpen(p)) navigate('#/tower/sommet');
    else modal({ title: 'Le sommet', body: `Il s’ouvrira quand les ${FLOOR_COUNT} étages seront posés. Il t’en manque ${FLOOR_COUNT - n}. Tout là-haut, huit énigmes et une dernière porte t’attendent… et une surprise.` });
  } }, h('span', { 'aria-hidden': 'true' }, t.done ? '👑' : summitOpen(p) ? '🗝️' : '☁️'),
  h('span', {}, h('strong', {}, 'Le sommet'), h('small', {}, t.done ? 'Terminé ! Tu peux refaire les énigmes.' : summitOpen(p) ? `${t.riddles.length} énigme${t.riddles.length > 1 ? 's' : ''} sur ${RIDDLES.length}` : `Encore ${plural(FLOOR_COUNT - n, 'étage')} à poser`)));

  const plans = QUARTERS.map((q) => h('section', { class: 'tour-quartier', style: `--c:${q.color}` },
    h('h2', {}, q.name, h('small', {}, q.sub)),
    h('div', { class: 'tour-plans' }, FLOORS.filter((f) => f.quarter === q.id).map((f) => {
      const done = litCount(p, f);
      return h('button', { class: `tour-plan${isBuilt(p, f) ? ' pose' : ''}`, type: 'button', style: `--c:${f.color}`, onclick: () => goFloor(f) },
        h('strong', {}, f.name), h('small', {}, f.room), windows(p, f),
        h('em', {}, isGold(p, f) ? 'Doré ✨' : isBuilt(p, f) ? 'Posé ✓' : done ? `${done} sur ${f.savoirs.length}` : 'À découvrir'));
    }))));

  app.append(
    h('div', { class: 'topbar' }, backButton('Retour au menu', () => navigate('#/home')),
      h('h1', { style: 'font-size:clamp(1.1rem, 5vw, 1.6rem)' }, 'La tour du savoir'), h('div', { class: 'spacer' }),
      h('span', { class: 'chip notes', title: 'Notes gagnées' }, `♪ ${p.notes}`)),
    h('div', { class: 'tour-page' },
      h('div', { class: 'tour-gauche' },
        h('div', { class: 'tour-accueil' }, h('div', { class: 'tour-colima idle-bob', html: colimaSVG({ mood: 'happy', size: '100%' }) }), h('div', { class: 'bubble' }, text)),
        towerPicture(p, { onPick: goFloor, fresh }),
        h('div', { class: 'card tour-mesure' },
          h('strong', {}, n ? `Ta tour mesure ${height(p)} mètres` : 'Ta tour attend son premier étage'),
          h('span', {}, `${plural(lit, 'fenêtre')} allumée${lit > 1 ? 's' : ''} sur ${WINDOW_COUNT}`),
          progressBar(lit / WINDOW_COUNT, 'Fenêtres allumées'))),
      h('div', { class: 'tour-droite' },
        summit,
        h('div', { class: 'tour-actions' },
          n ? button('🎫 Fais visiter ta tour', () => navigate('#/tower/visite'), 'pink') : null,
          lit >= 5 ? button('🔦 La ronde', () => navigate('#/tower/ronde'), 'ghost') : null,
          button('📖 Les mots de la tour', () => navigate('#/tower/mots'), 'ghost'),
          t.done ? button('📜 Mon diplôme', () => navigate('#/tower/diplome'), 'ghost') : null),
        plans)));
  if (fresh) {
    const timer = setTimeout(() => { sfxLevelUp(); confetti(80); }, 650);
    onCleanup(() => clearTimeout(timer));
    app.querySelector('.tour-ciel')?.scrollIntoView({ block: 'center' });
  }
}

// ---------- Une salle ----------
export function renderFloor(ctx, floor) {
  const { navigate } = ctx;
  const p = store.profile;
  const built = isBuilt(p, floor);
  const r = room(ctx, { cls: 'tour-salle', color: floor.color, back: () => navigate('#/tower'), backLabel: 'Retour à la tour', title: floor.name, sub: floor.room, extra: [windows(p, floor)] });
  const left = floor.savoirs.filter((s) => !isLit(p, floor, s)).length;
  const exam = built
    ? isGold(p, floor) ? ['Refaire l’épreuve pour le plaisir', 'Cet étage est doré : tu l’as refait sans une seule erreur.', 'ghost']
      : ['✨ Dorer cet étage', 'L’étage est posé. Refais l’épreuve sans une seule erreur, et il deviendra doré.', '']
    : [left === floor.savoirs.length ? '🏗️ Passer l’épreuve de l’étage' : '🏗️ Continuer l’épreuve', `Deux bonnes réponses allument une fenêtre. Encore ${plural(left, 'fenêtre')}, et l’étage se pose sur ta tour ! Une erreur n’enlève rien.`, 'good'];
  r.main.append(
    h('div', { class: 'tour-accueil large' }, h('div', { class: 'tour-colima idle-bob', html: colimaSVG({ mood: 'happy', size: '100%' }) }), h('div', { class: 'bubble' }, floor.intro)),
    h('div', { class: 'tour-savoirs' }, floor.savoirs.map((s, i) => {
      const lit = isLit(p, floor, s);
      return h('button', { class: `tour-savoir${lit ? ' allume' : ''}`, type: 'button', onclick: () => navigate(`#/tower/${floor.id}/${s.id}`) },
        h('span', { class: 'fenetre', 'aria-hidden': 'true' }), h('span', {}, h('small', {}, `Savoir ${i + 1}${lit ? ' · fenêtre allumée' : ''}`), h('strong', {}, s.title)));
    })),
    h('section', { class: 'card tour-epreuve' }, h('p', {}, exam[1]), button(exam[0], () => navigate(`#/tower/${floor.id}/epreuve`), `big ${exam[2]}`)),
    h('section', { class: 'card tour-liens' }, h('h3', {}, 'Pour pratiquer dans l’appli'), h('div', { class: 'ex-tools adv-demos' }, floor.links.map(([to, label]) => button(label, () => navigate(to), 'ghost small')))));
  if (built) r.main.append(button('🎫 Faire visiter cet étage', () => navigate(`#/tower/visite/${floor.id}`), 'ghost'));
}

/** Le texte d'un savoir, son dessin. */
const lessonBody = (s) => [...s.text.map((t) => h('p', {}, rich(t))), s.fig ? figure(s.fig()) : null];
/** Un dessin ; s'il défile (téléphone), il s'ouvre sur la partie dont on parle. */
function figure(html) {
  const el = h('div', { class: 'tour-figure', html });
  const mark = el.querySelector('[data-vu]');
  if (mark) requestAnimationFrame(() => { el.scrollLeft += mark.getBoundingClientRect().left - el.getBoundingClientRect().left - el.clientWidth / 3; });
  return el;
}

export function renderSavoir(ctx, floor, s) {
  const { navigate } = ctx;
  const p = store.profile;
  const secondary = p.settings.secondary || 'en';
  const i = floor.savoirs.indexOf(s);
  const next = floor.savoirs[i + 1];
  const r = room(ctx, { cls: 'tour-lecon', color: floor.color, back: () => navigate(`#/tower/${floor.id}`), backLabel: `Retour : ${floor.name}`, title: floor.name, sub: `Savoir ${i + 1} sur ${floor.savoirs.length}`, extra: [windows(p, floor)] });
  const left = goodLeft(p, floor, s);
  const demos = demosBlock(s.demos, { secondary });
  r.onCleanup(demos.stop);
  r.main.append(...[
    h('section', { class: 'card tour-texte' }, h('h2', {}, s.title), lessonBody(s)),
    demos.el,
    s.toy ? h('section', { class: 'card tour-labo' }, h('h3', {}, '✋ À toi d’essayer'), h('p', { class: 'adv-ask' }, s.toy.text), TOYS[s.toy.type](s.toy, { ...r, secondary })) : null,
    h('details', { class: 'card tour-plus' }, h('summary', {}, '🔭 Pour aller plus loin'), h('p', {}, rich(s.more)),
      h('dl', {}, s.words.map(([w, sense]) => [h('dt', {}, w), h('dd', {}, sense)]))),
    h('div', { class: 'ex-footer tour-suite' },
      i ? button('‹ Avant', () => navigate(`#/tower/${floor.id}/${floor.savoirs[i - 1].id}`), 'ghost') : null,
      button(left ? '💡 Allumer cette fenêtre' : 'Vérifier ce savoir', () => navigate(`#/tower/${floor.id}/${s.id}/questions`), `big ${left ? 'good' : 'ghost'}`),
      next ? button('Après ›', () => navigate(`#/tower/${floor.id}/${next.id}`), 'ghost') : button('Retour à la salle', () => navigate(`#/tower/${floor.id}`), 'ghost')),
  ].filter(Boolean));
}

// ---------- Les questions ----------
/** Questions déjà vues : on ne repose pas tout de suite la même. */
const seen = new Map();
function nextQuestion(floor, s) {
  const key = `${floor.id}/${s.id}`;
  let list = seen.get(key) || [];
  if (list.length >= s.qs.length) list = list.slice(-1);
  const free = s.qs.map((_, i) => i).filter((i) => !list.includes(i));
  const i = pick(free.length ? free : s.qs.map((_, k) => k));
  seen.set(key, [...list, i]);
  return s.qs[i];
}

/**
 * Une série de questions. items : [{ floor, savoir, need }] ; une bonne réponse en retire une à `need`,
 * une erreur ramène le savoir plus tard avec une autre question. La série se termine toujours bien.
 */
function runQuiz(ctx, { items, title, sub, color, back, backLabel, end }) {
  const p = store.profile;
  const secondary = p.settings.secondary || 'en';
  const r = room(ctx, { cls: 'tour-quiz', color, back, backLabel, title, sub });
  const g = guide();
  const lights = h('div', { class: 'tour-lumieres' });
  const dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const host = h('div', { class: 'ex-play' });
  const footer = h('div', { class: 'ex-footer' });
  r.main.append(h('div', { class: 'ex-main' }, g.el, h('div', { class: 'ex-play' }, dots, lights, host, footer)));
  const queue = items.map((x) => ({ ...x }));
  const total = queue.reduce((n, x) => n + x.need, 0);
  const news = { windows: [], floor: null, summit: false, notes: 0 };
  let good = 0;
  let errors = 0;

  function drawDots() {
    dots.replaceChildren(...Array.from({ length: total }, (_, i) => h('span', { class: i < good ? 'good' : i === good ? 'current' : '' })));
    const shown = [...new Set(items.map((x) => x.floor))];
    lights.replaceChildren(...(shown.length === 1 ? [windows(p, shown[0])] : []));
  }
  function ask() {
    if (!queue.length) return finish();
    const item = queue[0];
    delete r.keys.Enter;
    footer.replaceChildren();
    g.mood();
    g.say(good || errors ? pick(['Et celle-ci ?', 'On continue !', 'Prends ton temps.', 'Écoute bien, réfléchis bien.']) : 'Prends ton temps. Une erreur n’enlève rien !');
    drawDots();
    renderQuestion(nextQuestion(item.floor, item.savoir), {
      host, secondary, later: r.later, key: (k, fn) => { r.keys[k] = fn; },
      done(ok, q) {
        const cards = [];
        queue.shift();
        if (ok) {
          good++;
          item.need--;
          if (item.need > 0) queue.push(item);
          sfxGood();
          g.mood('happy', 'jump');
          const n = rightAnswer(p, item.floor, item.savoir);
          news.notes += n.notes;
          if (n.window) {
            news.windows.push(item.savoir);
            cards.push(h('strong', { class: 'tour-annonce' }, '💡 Une fenêtre s’allume !'));
            confetti(18);
          }
          if (n.floor) { news.floor = item.floor; news.summit = n.summit; justBuilt = item.floor.id; }
          touchStreak(p);
          store.save();
        } else {
          errors++;
          queue.splice(Math.min(2, queue.length), 0, item);
          sfxBad();
          g.mood('sad', 'shake');
          cards.push(button('📖 Relire le savoir', () => {
            const box = h('div', { class: 'tour-relire' }, lessonBody(item.savoir));
            modal({ title: item.savoir.title, body: box, cls: 'large', actions: [{ label: 'J’ai compris', value: true }] });
          }, 'small ghost tour-relire-bouton'));
        }
        drawDots();
        lights.querySelector('.fenetres')?.classList.toggle('pop-in', ok);
        g.say(h('strong', {}, ok ? pick(GOOD) : 'Pas tout à fait. On en reparlera !'), ...(cards.length && ok ? [h('br'), cards[0]] : []));
        r.keys.Enter = ask;
        delete r.keys[' '];
        // L'explication est juste au-dessus du bouton : on la voit aussi sur un petit écran.
        footer.replaceChildren(h('div', { class: `tour-pourquoi ${ok ? 'juste' : 'faux'}` }, h('p', {}, q.why), ok ? null : cards[0]), button(queue.length ? 'Continuer' : 'Terminer', ask, 'big good'));
        r.later(() => footer.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
      },
    });
    window.scrollTo(0, 0);
  }
  function finish() {
    delete r.keys.Enter;
    r.main.replaceChildren();
    end(r, { errors, ...news });
    window.scrollTo(0, 0);
  }
  ask();
}

/** L'écran de fin d'une série. */
function award(r, { title, text, art, notes = 0, actions, party = 60 }) {
  sfxLevelUp();
  confetti(party);
  r.main.append(h('section', { class: 'card adv-award tour-fin' }, art, h('h2', {}, title), ...[text].flat().map((t) => h('p', {}, t)),
    notes ? h('span', { class: 'chip notes' }, `+${notes} ♪`) : null,
    h('div', { class: 'row', style: 'justify-content:center' }, actions)));
}

const miniFloor = (p, floor) => h('div', { class: 'tour-mini' }, h('div', { class: `tour-etage${isGold(p, floor) ? ' dore' : ''}`, style: `--c:${floor.color}` }, h('span', { class: 'tour-nom' }, floor.short), windows(p, floor)));

function endOfFloor(ctx, floor, r, { errors, windows: lit, floor: built, summit, notes }, wasBuilt) {
  const { navigate } = ctx;
  const p = store.profile;
  if (built) {
    const t = towerOf(p);
    const quarter = QUARTERS.find((q) => q.id === floor.quarter);
    const whole = FLOORS.filter((f) => f.quarter === quarter.id).every((f) => isBuilt(p, f));
    return award(r, {
      title: `L’étage « ${floor.short} » est à toi !`, art: miniFloor(p, floor), notes, party: 120,
      text: [`Toutes ses fenêtres sont allumées. Ta tour a maintenant ${plural(t.floors.length, 'étage')} : ${height(p)} mètres !`,
        summit ? 'C’était le dernier… Là-haut, les nuages s’écartent : le sommet est ouvert !' : whole ? `Tout le quartier « ${quarter.name} » est construit. Et si tu faisais visiter ta tour à quelqu’un ?` : null].filter(Boolean),
      actions: [button('Voir ma tour', () => navigate('#/tower'), 'big good')],
    });
  }
  const gold = wasBuilt && !errors ? gild(p, floor) : 0;
  if (gold) store.save();
  if (wasBuilt) {
    return award(r, gold
      ? { title: 'Sans une seule erreur !', text: `L’étage « ${floor.short} » devient doré. On le verra briller de loin !`, art: miniFloor(p, floor), notes: gold, party: 120, actions: [button('Voir ma tour', () => navigate('#/tower'), 'big good')] }
      : { title: 'Bien joué !', text: isGold(p, floor) ? 'Cet étage n’a plus de secret pour toi.' : `${plural(errors, 'erreur')} seulement : tu connais bien cet étage. Pour le dorer, il faut tout réussir du premier coup.`, art: miniFloor(p, floor), actions: [button('Retour à la salle', () => navigate(`#/tower/${floor.id}`), 'big good')] });
  }
  const left = floor.savoirs.length - litCount(p, floor);
  return award(r, {
    title: lit.length ? (lit.length > 1 ? `${lit.length} fenêtres de plus !` : 'Une fenêtre de plus !') : 'Bien joué !', art: miniFloor(p, floor), notes,
    text: left ? `Encore ${plural(left, 'fenêtre')} à allumer, et l’étage se posera sur ta tour.` : 'Toutes les fenêtres de cet étage sont allumées.',
    actions: [button('Retour à la salle', () => navigate(`#/tower/${floor.id}`), 'ghost'), left ? button('Continuer l’épreuve', () => navigate(`#/tower/${floor.id}/epreuve`), 'big good') : null],
  });
}

export function renderExam(ctx, floor) {
  const p = store.profile;
  const wasBuilt = isBuilt(p, floor);
  const items = wasBuilt ? shuffle(floor.savoirs).map((savoir) => ({ floor, savoir, need: 1 }))
    : floor.savoirs.filter((s) => !isLit(p, floor, s)).map((savoir) => ({ floor, savoir, need: goodLeft(p, floor, savoir) }));
  runQuiz(ctx, {
    items, title: floor.name, sub: wasBuilt ? 'L’épreuve dorée' : 'L’épreuve de l’étage', color: floor.color,
    back: () => ctx.navigate(`#/tower/${floor.id}`), backLabel: 'Quitter l’épreuve (tes fenêtres restent allumées)',
    end: (r, news) => endOfFloor(ctx, floor, r, news, wasBuilt),
  });
}

export function renderSavoirQuiz(ctx, floor, s) {
  const p = store.profile;
  const left = goodLeft(p, floor, s);
  runQuiz(ctx, {
    items: [{ floor, savoir: s, need: left || 2 }], title: s.title, sub: floor.name, color: floor.color,
    back: () => ctx.navigate(`#/tower/${floor.id}/${s.id}`), backLabel: 'Retour au savoir',
    end(r, news) {
      if (news.floor || left) return endOfFloor(ctx, floor, r, news, false);
      return award(r, { title: 'Tu t’en souviens bien !', text: 'La fenêtre brille toujours autant.', art: miniFloor(p, floor), actions: [button('Retour à la salle', () => ctx.navigate(`#/tower/${floor.id}`), 'big good')] });
    },
  });
}

/** La ronde : cinq questions sur ce qu'on sait déjà, prises un peu partout dans la tour, les plus anciennes d'abord. */
export function renderRound(ctx) {
  const p = store.profile;
  const t = towerOf(p);
  const known = FLOORS.flatMap((floor) => floor.savoirs.filter((s) => isLit(p, floor, s)).map((savoir) => ({ floor, savoir, need: 1, last: Math.max(t.lit[`${floor.id}/${savoir.id}`], t.seen?.[`${floor.id}/${savoir.id}`] || 0) })));
  if (known.length < 5) return ctx.navigate('#/tower');
  const items = shuffle(known.sort((a, b) => a.last - b.last).slice(0, 12)).slice(0, 5);
  return runQuiz(ctx, {
    items, title: 'La ronde du soir', sub: 'Cinq fenêtres à saluer, partout dans la tour', color: '#6a78d8',
    back: () => ctx.navigate('#/tower'), backLabel: 'Retour à la tour',
    end(r, { errors }) {
      t.seen = { ...t.seen, ...Object.fromEntries(items.map((x) => [`${x.floor.id}/${x.savoir.id}`, Date.now()])) };
      p.notes += 1;
      store.save();
      award(r, { title: 'La ronde est finie', text: errors ? 'Tu as retrouvé tout ce que tu avais un peu oublié. C’est comme ça qu’on retient pour de bon !' : 'Pas une hésitation ! Tout est bien rangé dans ta tête.', art: h('div', { class: 'adv-prize', html: colimaSVG({ mood: 'happy', size: '100%' }) }), notes: 1, actions: [button('Retour à la tour', () => ctx.navigate('#/tower'), 'big good')] });
    },
  });
}

// ---------- Le sommet ----------
export function renderSummit(ctx) {
  const { navigate } = ctx;
  const p = store.profile;
  const t = towerOf(p);
  const r = room(ctx, { cls: 'tour-haut', color: '#7a63e0', back: () => navigate('#/tower'), backLabel: 'Retour à la tour', title: 'Le sommet', sub: `${t.riddles.length} énigme${t.riddles.length > 1 ? 's' : ''} sur ${RIDDLES.length}` });
  const g = h('div', { class: 'tour-accueil large' }, h('div', { class: 'tour-colima idle-bob', html: colimaSVG({ mood: doorOpen(p) ? 'happy' : 'idle', size: '100%' }) }),
    h('div', { class: 'bubble' }, t.done ? 'La porte est ouverte depuis longtemps, mais les énigmes sont toujours là, si tu veux les refaire… ou les poser à tes parents !'
      : doorOpen(p) ? 'Huit énigmes, huit notes. Il ne reste que la dernière porte. Je n’ose pas regarder !'
        : t.riddles.length ? 'Chaque énigme te donne une note. Garde-les bien : il en faudra huit pour la dernière porte.'
          : 'Nous y voilà. Ces énigmes sont difficiles, même pour les grands. Prends ton temps, sers-toi des indices, et reviens demain si tu veux : rien ne se perd.'));
  r.main.append(g,
    h('div', { class: 'enigmes' }, RIDDLES.map((x, i) => {
      const done = t.riddles.includes(x.id);
      return h('button', { class: `enigme${done ? ' faite' : ''}`, type: 'button', style: `--c:${x.color}`, onclick: () => navigate(`#/tower/sommet/${x.id}`) },
        h('b', {}, done ? '✓' : String(i + 1)), h('strong', {}, x.name), h('small', {}, done ? `Ta note : ${x.gift[0]}` : x.story));
    })),
    h('button', { class: `porte${doorOpen(p) ? ' ouverte' : ''}`, type: 'button', onclick: () => {
      if (doorOpen(p)) navigate('#/tower/sommet/porte');
      else modal({ title: DOOR.name, body: `Elle a huit serrures, et il te manque ${plural(RIDDLES.length - t.riddles.length, 'note')}.` });
    } }, h('span', { 'aria-hidden': 'true' }, t.done ? '🌟' : doorOpen(p) ? '🚪' : '🔒'), h('strong', {}, DOOR.name)));
}

export function renderRiddle(ctx, riddle) {
  const { navigate } = ctx;
  const p = store.profile;
  const door = riddle === DOOR;
  const secondary = p.settings.secondary || 'en';
  const r = room(ctx, { cls: 'tour-quiz tour-haut', color: riddle.color, back: () => navigate('#/tower/sommet'), backLabel: 'Retour au sommet', title: riddle.name, sub: 'Le sommet' });
  const g = guide();
  const host = h('div', { class: 'ex-play' });
  const footer = h('div', { class: 'ex-footer' });
  const hints = h('div', { class: 'tour-indices' });
  let shown = 0;
  let tries = 0;
  const hintButton = button('', () => {
    shown++;
    sfxPop();
    drawHints();
  }, 'ghost');
  const drawHints = () => {
    hintButton.textContent = shown < riddle.hints.length ? fr(`🕯️ ${shown ? 'Encore un indice' : 'Un indice ?'} (${riddle.hints.length - shown})`) : '';
    hintButton.hidden = shown >= riddle.hints.length;
    hints.replaceChildren(...riddle.hints.slice(0, shown).map((x, i) => h('p', {}, h('b', {}, `${i + 1}. `), x)), hintButton);
  };
  const cards = door ? h('div', { class: 'notes-gagnees' }, shuffle(RIDDLES).map((x) => h('div', { class: 'note-gagnee', style: `--c:${x.color}` }, h('strong', {}, x.gift[0]), h('span', {}, x.gift[2])))) : null;
  r.main.append(h('div', { class: 'ex-main' }, g.el, h('div', { class: 'ex-play' }, cards, host, footer, hints)));

  function ask() {
    renderQuestion(riddle.question, {
      host, secondary, later: r.later, key: (k, fn) => { r.keys[k] = fn; },
      again: () => r.later(ask, 1600),
      miss(message) {
        tries++;
        sfxBad();
        g.mood('sad', 'shake');
        g.say(tries % 3 === 0 && shown < riddle.hints.length ? 'Elle est coriace, celle-là. Veux-tu un indice ?' : pick(['Pas encore…', 'Presque !', 'On cherche encore.', 'Réfléchissons…']));
        const word = h('p', { class: 'tour-pourquoi faux pop' }, message);
        footer.replaceChildren(word);
        r.later(() => word.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
        r.later(() => g.mood(), 1500);
      },
      done(_, q) {
        hints.replaceChildren();
        g.mood('happy', 'jump');
        if (door) return open();
        const notes = solveRiddle(p, riddle);
        touchStreak(p);
        store.save();
        sfxLevelUp();
        confetti(60);
        g.say(h('strong', {}, 'Énigme résolue !'));
        const go = () => navigate('#/tower/sommet');
        r.keys.Enter = go;
        footer.replaceChildren(h('div', { class: 'tour-pourquoi juste' }, h('p', {}, riddle.after || q.why)), h('div', { class: 'note-recue', style: `--c:${riddle.color}` }, h('strong', {}, riddle.gift[0]), h('span', {}, `« ${riddle.gift[2]} »`), notes ? h('em', { class: 'chip notes' }, `+${notes} ♪`) : null), button('Garder cette note', go, 'big good'));
        r.later(() => footer.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
      },
    });
  }
  function open() {
    const notes = finishTower(p);
    touchStreak(p);
    store.save();
    r.later(() => ceremony(r, ctx, notes), 900);
  }
  g.say(riddle.story);
  drawHints();
  ask();
}

/** La porte s'ouvre : la mélodie de l'enfant, reprise par tout l'orchestre, puis la récompense. */
function ceremony(r, { navigate }, notes) {
  const p = store.profile;
  const hat = ACCESSORIES.find((a) => a.id === TOWER_HAT);
  r.main.replaceChildren();
  delete r.keys.Enter;
  confetti(200);
  r.later(() => confetti(160), 2500);
  playScore(FANFARE);
  const friend = h('div', { class: 'mascot-svg', html: companionSVG(p, { accessory: hat.id, mood: 'happy', size: '100%' }) });
  r.main.append(
    towerPicture(p),
    h('section', { class: 'card adv-award tour-fin' },
      h('h2', {}, `${p.name}, la tour du savoir est à toi !`),
      h('p', { class: 'adv-win' }, DOOR.after),
      h('p', {}, `${FLOOR_COUNT} étages, ${WINDOW_COUNT} savoirs, ${RIDDLES.length} énigmes. Tu connais maintenant des choses que beaucoup de grandes personnes ignorent. C’est un travail immense, et c’est le tien.`),
      notes ? h('span', { class: 'chip notes' }, `+${notes} ♪`) : null,
      h('div', { class: 'adv-reward' }, friend, h('div', {}, h('h3', {}, `Nouvelle tenue : ${hat.name}`), h('p', {}, `${companionName(p)} la portera avec fierté.`),
        h('button', { class: 'btn', type: 'button', onclick: (e) => {
          p.accessory = hat.id;
          store.save();
          sfxPop();
          e.currentTarget.textContent = 'C’est mis ! ✓';
          e.currentTarget.disabled = true;
        } }, 'La porter tout de suite'))),
      h('div', { class: 'tour-parents' }, h('h3', {}, '👨‍👩‍👧 Va chercher tes parents !'),
        h('p', {}, 'Montre-leur ta tour. C’est toi le guide : tu expliques, tu fais écouter, et tu leur poses les questions. Verront-ils la réponse avant toi ?'),
        h('div', { class: 'row', style: 'justify-content:center' }, button('🎫 Commencer la visite', () => navigate('#/tower/visite'), 'big good'), button('📜 Voir mon diplôme', () => navigate('#/tower/diplome'), 'pink'), button('Voir ma tour', () => navigate('#/tower'), 'ghost')))));
  window.scrollTo(0, 0);
}

// ---------- Faire visiter ----------
export function renderVisit(ctx, only) {
  const { navigate } = ctx;
  const p = store.profile;
  const floors = towerOf(p).floors.map((id) => FLOOR_BY_ID[id]).filter(Boolean);
  if (!floors.length) return navigate('#/tower');
  let i = Math.max(-1, floors.indexOf(only));
  const back = only ? () => navigate(`#/tower/${only.id}`) : () => navigate('#/tower');
  const r = room(ctx, { cls: 'tour-visite', color: '#ee6f8d', back, backLabel: 'Finir la visite', title: 'La visite guidée', sub: `Ton guide : ${p.name}` });
  const box = r.main.parentElement;
  let stop = null;
  r.onCleanup(() => stop?.());
  const line = (icon, label, ...content) => h('div', { class: 'visite-ligne' }, h('span', { 'aria-hidden': 'true' }, icon), h('div', {}, h('small', {}, label), ...content));
  function show() {
    stop?.();
    stop = null;
    stopMusic();
    const go = (d) => () => { i += d; show(); };
    if (i < 0) {
      box.style.setProperty('--c', '#ee6f8d');
      r.keys.Enter = go(1);
      r.main.replaceChildren(h('section', { class: 'card adv-award' }, h('div', { class: 'tour-duo' }, h('div', { html: colimaSVG({ mood: 'happy', size: '100%' }) }), h('div', { html: companionSVG(p, { mood: 'happy', size: '100%' }) })),
        h('h2', {}, 'C’est toi, le guide !'), h('p', {}, `Installe tes invités devant l’écran. À chaque étage, tu leur expliques une chose, tu leur fais écouter, et tu leur poses une question. ${plural(floors.length, 'étage')} à visiter.`),
        h('p', { class: 'muted' }, 'Les phrases sont là pour t’aider. Dis-les avec tes mots à toi !'), button('Monter au premier étage', go(1), 'big good')));
      return;
    }
    if (i >= floors.length) {
      r.keys.Enter = back;
      sfxLevelUp();
      confetti(120);
      r.main.replaceChildren(towerPicture(p), h('section', { class: 'card adv-award' }, h('h2', {}, 'La visite est finie !'), h('p', {}, 'Demande à tes invités : quel étage ont-ils préféré ? Et qu’est-ce qu’ils ne savaient pas ?'),
        h('div', { class: 'row', style: 'justify-content:center' }, towerOf(p).done ? button('📜 Montrer mon diplôme', () => navigate('#/tower/diplome'), 'pink') : null, button('Retour à la tour', () => navigate('#/tower'), 'big good'))));
      return;
    }
    const f = floors[i];
    const s = f.savoirs.find((x) => x.id === f.visit.hear[0]);
    const demo = s.demos[f.visit.hear[1]];
    const roll = makeRoll({ secondary: p.settings.secondary || 'en' });
    stop = roll.stop;
    const answer = h('p', { class: 'visite-reponse', hidden: true }, f.visit.reply);
    const reveal = button('Donner la réponse', () => { answer.hidden = false; reveal.hidden = true; sfxGood(); confetti(24); }, 'ghost');
    const last = only || i === floors.length - 1;
    const next = only ? back : go(1);
    r.keys.Enter = () => (answer.hidden ? reveal.click() : next());
    box.style.setProperty('--c', f.color);
    r.main.replaceChildren(h('section', { class: 'card visite' },
      h('div', { class: 'visite-titre' }, miniFloor(p, f), h('h2', {}, `Étage ${i + 1} : ${f.name}`)),
      line('💬', 'Tu dis', h('p', {}, f.visit.say)),
      line('👂', 'Tu fais écouter', button(`▶ ${demo.label}`, () => roll.play(demo.score)), roll.el),
      line('❓', 'Tu demandes', h('p', {}, f.visit.ask), reveal, answer),
      h('div', { class: 'ex-footer tour-suite' }, only || !i ? null : button('‹ Étage d’avant', go(-1), 'ghost'), button(only ? 'Finir' : last ? 'Arriver en haut' : 'Étage suivant ›', next, 'big good'))));
    requestAnimationFrame(() => roll.show(demo.score));
    window.scrollTo(0, 0);
  }
  show();
}

// ---------- Le diplôme ----------
export function renderDiploma({ app, navigate }) {
  const p = store.profile;
  const t = towerOf(p);
  if (!t.done) return navigate('#/tower');
  app.append(
    h('div', { class: 'topbar pas-imprimer' }, backButton('Retour à la tour', () => navigate('#/tower')), h('h1', { style: 'font-size:clamp(1.1rem, 5vw, 1.6rem)' }, 'Mon diplôme'), h('div', { class: 'spacer' }), button('🖨️ Imprimer', () => window.print())),
    h('section', { class: 'diplome' },
      h('div', { class: 'diplome-cadre' },
        h('p', { class: 'diplome-haut' }, 'La tour du savoir'),
        h('p', {}, 'Moi, Colima, escargot architecte, je certifie que'),
        h('h2', {}, p.name),
        h('p', {}, `a construit une tour de ${height(p)} mètres, allumé ses ${WINDOW_COUNT} fenêtres, résolu les ${RIDDLES.length} énigmes du sommet et ouvert la dernière porte.`),
        h('div', { class: 'diplome-tour' }, h('div', { html: companionSVG(p, { accessory: TOWER_HAT, mood: 'happy', size: '100%' }) }), towerPicture(p), h('div', { html: colimaSVG({ mood: 'happy', size: '100%' }) })),
        h('div', { class: 'diplome-quartiers' }, QUARTERS.map((q) => h('span', { style: `--c:${q.color}` }, q.name))),
        t.gold.length ? h('p', {}, t.gold.length === FLOOR_COUNT ? 'Tous ses étages sont en or !' : `${plural(t.gold.length, 'étage')} en or`) : null,
        h('p', { class: 'diplome-date' }, `Le ${new Date(t.done).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`))));
}

// ---------- Les mots ----------
export function renderWords(ctx) {
  const { navigate } = ctx;
  const r = room(ctx, { cls: 'tour-mots', color: '#5b9bd5', back: () => navigate('#/tower'), backLabel: 'Retour à la tour', title: 'Les mots de la tour', sub: `${GLOSSARY.length} mots expliqués` });
  const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const list = h('dl', { class: 'mots' });
  const field = h('input', { type: 'search', class: 'mots-cherche', placeholder: 'Chercher un mot…', 'aria-label': 'Chercher un mot', oninput: () => draw() });
  function draw() {
    const q = plain(field.value.trim());
    const found = GLOSSARY.filter((g) => !q || plain(g.word).includes(q) || plain(g.sense).includes(q)).sort((a, b) => (q ? plain(b.word).startsWith(q) - plain(a.word).startsWith(q) : 0));
    list.replaceChildren(...(found.length ? found.map((g) => h('div', { class: 'mot', style: `--c:${g.floor.color}` }, h('dt', {}, g.word), h('dd', {}, `${g.sense}.`, ' ', h('button', { type: 'button', class: 'lien', onclick: () => navigate(`#/tower/${g.floor.id}/${g.savoir.id}`) }, g.floor.short))))
      : [h('p', { class: 'muted' }, 'Ce mot n’est pas encore dans la tour.')]));
  }
  r.main.append(field, list);
  draw();
}

/** #/tower/<étage>/<savoir>/questions, etc. */
export function routeTower(ctx, arg, arg2, arg3) {
  const p = store.profile;
  if (!arg) return renderTower(ctx);
  if (arg === 'mots') return renderWords(ctx);
  if (arg === 'ronde') return renderRound(ctx);
  if (arg === 'diplome') return renderDiploma(ctx);
  if (arg === 'visite') return renderVisit(ctx, arg2 && isBuilt(p, { id: arg2 }) ? FLOOR_BY_ID[arg2] : null);
  if (arg === 'sommet') {
    if (!summitOpen(p)) return ctx.navigate('#/tower');
    if (!arg2) return renderSummit(ctx);
    if (arg2 === 'porte') return doorOpen(p) ? renderRiddle(ctx, DOOR) : ctx.navigate('#/tower/sommet');
    return RIDDLE_BY_ID[arg2] ? renderRiddle(ctx, RIDDLE_BY_ID[arg2]) : ctx.navigate('#/tower/sommet');
  }
  const floor = FLOOR_BY_ID[arg];
  if (!floor) return ctx.navigate('#/tower');
  if (!arg2) return renderFloor(ctx, floor);
  if (arg2 === 'epreuve') return renderExam(ctx, floor);
  const s = floor.savoirs.find((x) => x.id === arg2);
  if (!s) return ctx.navigate(`#/tower/${floor.id}`);
  return arg3 === 'questions' ? renderSavoirQuiz(ctx, floor, s) : renderSavoir(ctx, floor, s);
}
