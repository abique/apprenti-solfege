// Les questions de la tour. Une question se répond une seule fois : juste, la fenêtre s'allume ; sinon, on explique,
// et le même savoir reviendra plus tard avec une autre question. Personne ne perd.
import { stopMusic } from '../audio.js';
import { notePads } from '../adventures/challenges.js';
import { playInstrument } from '../instruments.js';
import { midiToFlat, midiToNote, noteName } from '../music.js';
import { answerButton, animate, fr, h, shuffle } from '../ui.js';
import { noteSign, VALUES } from './figs.js';
import { makeRoll } from './roll.js';

const COLORS = ['#4dabf7', '#ff9f43', '#9775fa', '#2fb98a', '#f783ac', '#e0a800'];

/** Le type d'une question, d'après ce qu'elle contient. */
export const kindOf = (q) => (q.order ? 'ordre' : q.want ? 'jouer' : q.sign ? 'mesure' : q.code ? 'code' : q.pairs ? 'paires' : 'choix');

/**
 * Affiche une question dans `host`.
 * @param {object|Function} question  une question, ou une fonction qui en invente une
 * @param {{host:HTMLElement, secondary:string, later:Function, key:Function, done:(ok:boolean, q:object) => void,
 *   miss?:(message:string) => void}} api  miss : au sommet, une erreur ne donne pas la réponse et on recommence tout de suite
 */
export function renderQuestion(question, api) {
  const q = typeof question === 'function' ? question() : question;
  let answered = false;
  const stage = h('div', { class: 'ex-stage card tour-question' });
  const tools = h('div', { class: 'ex-tools' });
  const zone = h('div', {});
  api.host.replaceChildren(stage, tools, zone);
  api.host.question = q; // pour les robots de vérification
  const roll = makeRoll({ secondary: api.secondary });
  const hear = q.hear && (() => {
    orb.classList.add('playing');
    roll.play(q.hear, () => orb.classList.remove('playing'));
  });
  const orb = q.hear && h('button', { class: 'listen-orb', type: 'button', 'aria-label': 'Réécouter', onclick: hear }, '♪');
  stage.append(...[orb, h('p', { class: 'adv-ask' }, q.ask), q.fig && h('div', { html: q.fig })].filter(Boolean));
  if (hear) {
    tools.append(h('button', { class: 'btn ghost', type: 'button', onclick: hear }, '🔁 Réécouter'));
    api.key(' ', hear);
    // Le dessin ne doit pas souffler la réponse : il n'apparaît qu'après.
    api.later(() => { if (!answered) hear(); }, 450);
  }
  function finish(ok) {
    if (answered) return;
    answered = true;
    zone.classList.add('answers-locked');
    if (q.hear) { stage.append(roll.el); roll.show(q.hear); }
    api.done(ok, q);
  }
  /** Une réponse : juste, ou fausse avec un petit mot pour aider à recommencer (utilisé seulement au sommet). */
  const answer = (ok, message) => { if (ok || !api.miss) finish(ok); else api.miss(message); };
  ({ choix, ordre, jouer, mesure, code, paires })[kindOf(q)]({ q, zone, stage, tools, finish, answer, api, secret: Boolean(api.miss), isDone: () => answered });
}

/** Le nombre au début d'une réponse : « 10 000 fois » → 10000. */
export const numberIn = (text) => parseFloat(text.replace(/(\d)[\s\u00a0\u202f](?=\d)/g, '$1'));

function choix({ q, zone, finish, isDone, secret, api }) {
  const list = q.keep ? [q.good, ...q.bad].sort((a, b) => numberIn(a) - numberIn(b)) : shuffle([q.good, ...q.bad]);
  const long = Math.max(...list.map((x) => x.length));
  zone.className = `ex-answers wide tour-reponses${long > 26 ? ' longues' : ''}`;
  const buttons = list.map((label, i) => answerButton({
    label, index: i, color: COLORS[i % COLORS.length],
    onClick: () => {
      if (isDone()) return;
      const ok = label === q.good;
      if (!ok && secret) { api.miss('Celui-là se trompe. On te rejoue une autre musique : écoute bien !'); api.again(); return; }
      buttons[i].classList.add(ok ? 'good' : 'bad');
      if (!ok) buttons[list.indexOf(q.good)].classList.add('reveal');
      finish(ok);
    },
  }));
  zone.append(...buttons);
}

function ordre({ q, zone, finish, isDone, secret, api }) {
  let mixed;
  do mixed = shuffle(q.order); while (mixed.every((x, i) => x === q.order[i]));
  const placed = q.order.map(() => null); // enlever une carte laisse un trou : les autres ne bougent pas
  const sure = new Set(); // au sommet : les places déjà vérifiées
  const full = () => placed.every(Boolean);
  zone.className = 'tour-ordre';
  const slots = q.order.map((_, i) => h('button', { class: 'ordre-case', type: 'button', onclick: () => { if (!isDone() && placed[i] && !sure.has(i)) { placed[i] = null; draw(); } } }));
  const cards = mixed.map((x, i) => answerButton({ label: x, index: i, color: COLORS[i % COLORS.length], onClick: () => { if (!isDone() && !placed.includes(x) && !full()) { placed[placed.indexOf(null)] = x; draw(); } } }));
  const check = h('button', { class: 'btn big good', type: 'button', onclick: () => {
    if (isDone() || !full()) return;
    const ok = placed.every((x, i) => x === q.order[i]);
    if (!ok && secret) {
      // Les cartes bien placées restent, les autres redescendent toutes seules.
      placed.forEach((x, i) => { if (x === q.order[i]) sure.add(i); else slots[i].classList.add('faux'); });
      check.disabled = true;
      api.later(() => { placed.forEach((x, i) => { if (!sure.has(i)) placed[i] = null; }); draw(); }, 900);
      return api.miss(sure.size ? `${sure.size} ${sure.size > 1 ? 'cartes sont à leur place : elles restent' : 'carte est à sa place : elle reste'}. Les autres redescendent.` : 'Aucune n’est encore à sa place. On recommence !');
    }
    slots.forEach((s, i) => { s.classList.add(placed[i] === q.order[i] ? 'juste' : 'faux'); if (placed[i] !== q.order[i]) s.append(h('small', {}, `→ ${q.order[i]}`)); });
    check.hidden = true;
    finish(ok);
  } }, 'C’est mon ordre !');
  function draw() {
    slots.forEach((s, i) => { s.replaceChildren(h('b', {}, String(i + 1)), placed[i] ? fr(placed[i]) : '…'); s.classList.toggle('plein', !!placed[i]); s.classList.toggle('juste', sure.has(i)); s.classList.remove('faux'); });
    cards.forEach((c, i) => { c.disabled = placed.includes(mixed[i]); });
    check.disabled = !full();
  }
  draw();
  zone.append(h('div', { class: 'ordre-cases' }, slots), h('div', { class: 'ex-answers wide tour-reponses' }, cards), h('div', { class: 'ex-footer' }, check));
}

function jouer({ q, zone, stage, finish, api, isDone, secret }) {
  const pressed = [];
  const trail = h('div', { class: 'echo-trail', 'aria-hidden': 'true' }, q.want.map(() => h('span')));
  const name = (m) => noteName((q.flats ? midiToFlat : midiToNote)(m));
  const pads = notePads({ instrument: q.instrument, midis: q.pads, flats: q.flats, secondary: api.secondary, onPress(m) {
    if (isDone()) return;
    pressed.push(m);
    trail.children[pressed.length - 1].className = 'on';
    const ok = m === q.want[pressed.length - 1];
    if (ok && pressed.length < q.want.length) return;
    if (!ok && secret) {
      const right = pressed.length - 1;
      pressed.length = 0;
      api.later(() => [...trail.children].forEach((x) => { x.className = ''; }), 350);
      return api.miss(right ? `${right > 1 ? `Les ${right} premières notes sont bonnes` : 'La première note est bonne'}, mais pas la suivante. On repart du début !` : 'La première note n’est pas la bonne. On repart du début !');
    }
    if (!ok) q.want.forEach((w, i) => {
      playInstrument(q.instrument, w, { delay: 0.7 + i * 0.45, dur: 0.5 });
      api.later(() => pads.flash(q.pads.indexOf(w)), 730 + i * 450);
    });
    trail.after(h('p', { class: 'muted' }, `La réponse : ${q.want.map(name).join(' · ')}`));
    finish(ok);
  } });
  stage.append(trail, pads.el);
  zone.className = 'tour-jouer';
}

const PIECES = ['ronde', 'blanche pointée', 'blanche', 'noire', 'croche'];
function mesure({ q, zone, stage, finish, isDone }) {
  const mine = [];
  const bar = h('div', { class: 'mesure' });
  const sum = () => [...q.given, ...mine].reduce((a, n) => a + VALUES[n], 0);
  const draw = () => {
    bar.replaceChildren(h('div', { class: 'mesure-chiffre' }, h('b', {}, q.sign[0]), h('b', {}, q.sign[1])),
      ...q.given.map((n) => h('span', { html: noteSign(n, 40) })),
      ...mine.map((n, i) => h('button', { type: 'button', 'aria-label': `Enlever : ${n}`, html: noteSign(n, 40), onclick: () => { if (!isDone()) { mine.splice(i, 1); draw(); } } })),
      h('i', { class: 'mesure-fin' }));
    close.disabled = !mine.length;
  };
  const close = h('button', { class: 'btn big good', type: 'button', onclick: () => {
    if (isDone()) return;
    const ok = sum() === q.beats;
    bar.classList.add(ok ? 'juste' : 'faux');
    animate(bar, ok ? 'pop-in' : 'secoue');
    const over = sum() - q.beats;
    if (!ok) bar.after(h('p', { class: 'muted' }, `Ta mesure est trop ${over > 0 ? 'longue' : 'courte'} : il fallait ${q.beats} noire${q.beats > 1 ? 's' : ''} en tout, et tu en as mis ${String(sum()).replace('.', ',')}.`));
    close.hidden = true;
    finish(ok);
  } }, 'Fermer la mesure');
  stage.append(bar);
  draw();
  zone.className = 'tour-pieces';
  zone.append(h('div', { class: 'ex-tools' }, PIECES.filter((n) => VALUES[n] <= q.beats).map((n) => h('button', { class: 'answer piece', type: 'button', style: '--c:#8f78f5', onclick: () => { if (!isDone() && mine.length < 9) { mine.push(n); draw(); } } }, h('span', { html: noteSign(n, 34) }), h('span', { class: 'answer-sub' }, n)))),
    h('div', { class: 'ex-footer' }, close));
  stopMusic();
}

/** Des roues à chiffres, une par indice (ou plusieurs pour un seul nombre). */
function code({ q, zone, stage, answer, api, isDone }) {
  const value = [...q.code].map(() => 0);
  const roll = makeRoll({ secondary: api.secondary });
  const wheel = (i) => {
    const b = h('button', { class: 'roue-chiffre', type: 'button', 'aria-label': `Roue ${i + 1}`, onclick: () => turn(1) }, '0');
    const turn = (d) => { if (isDone()) return; value[i] = (value[i] + d + 10) % 10; b.textContent = value[i]; animate(b, 'tourne'); };
    return h('div', { class: 'roue-boite' }, h('button', { class: 'roue-pas', type: 'button', 'aria-label': 'Un de plus', onclick: () => turn(1) }, '▲'), b, h('button', { class: 'roue-pas', type: 'button', 'aria-label': 'Un de moins', onclick: () => turn(-1) }, '▼'));
  };
  const one = q.clues.length === 1;
  stage.append(h('div', { class: `indices${one ? ' seul' : ''}` }, q.clues.map((c, i) => h('div', { class: 'indice' },
    h('p', {}, c.text, c.hear ? ' ' : null, c.hear ? h('button', { class: 'btn small ghost', type: 'button', onclick: () => roll.play(c.hear) }, '▶ Écouter') : null),
    h('div', { class: 'roues' }, one ? value.map((_, k) => wheel(k)) : wheel(i))))));
  zone.className = 'ex-footer';
  zone.append(h('button', { class: 'btn big good', type: 'button', onclick: () => {
    const right = value.filter((v, i) => v === Number(q.code[i])).length;
    answer(right === value.length, one ? 'Ce n’est pas ce nombre. Essaie de trouver d’abord pour deux cloches.' : right === 0 ? 'Aucune roue n’est au bon endroit. Reprends les indices un par un.' : right === 1 ? 'Une seule roue est au bon endroit. Laquelle ?' : `${right} roues sur ${value.length} sont au bon endroit. Lesquelles ?`);
  } }, 'Tourner la clé'));
}

/** Associer chaque musique à son nom : on touche un tableau (il joue), puis un nom. */
function paires({ q, zone, stage, answer, api, isDone }) {
  const roll = makeRoll({ secondary: api.secondary });
  const frames = shuffle(q.pairs);
  const names = shuffle(q.pairs.map((p) => p[0]));
  const chosen = frames.map(() => null);
  let now = -1;
  const pictures = frames.map(([, score], i) => h('button', { class: 'tableau', type: 'button', onclick: () => { if (isDone()) return; now = i; roll.play(score); draw(); } }));
  const labels = names.map((name) => h('button', { class: 'btn ghost', type: 'button', onclick: () => {
    if (isDone() || now < 0) return;
    const old = chosen.indexOf(name);
    if (old >= 0) chosen[old] = null;
    chosen[now] = name;
    draw();
  } }, name));
  const check = h('button', { class: 'btn big good', type: 'button', onclick: () => {
    const right = chosen.filter((c, i) => c === frames[i][0]).length;
    answer(right === frames.length, right === 0 ? 'Aucun portrait n’est à sa place. Réécoute, et échange des noms.' : right === 1 ? 'Un seul portrait est à sa place. Réécoute, et échange des noms.' : `${right} portraits sont à leur place. Réécoute les autres !`);
  } }, 'Accrocher les portraits');
  function draw() {
    pictures.forEach((b, i) => { b.replaceChildren(h('b', {}, String(i + 1)), h('span', {}, '♪'), h('small', {}, chosen[i] || '…')); b.classList.toggle('ici', i === now); b.classList.toggle('plein', !!chosen[i]); });
    labels.forEach((b, i) => b.classList.toggle('pris', chosen.includes(names[i])));
    check.disabled = chosen.includes(null);
  }
  draw();
  stage.append(h('div', { class: 'tableaux' }, pictures));
  zone.className = 'tour-ordre';
  zone.append(h('div', { class: 'ex-tools' }, labels), h('div', { class: 'ex-footer' }, check));
}
