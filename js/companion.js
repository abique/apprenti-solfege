// Le compagnon du joueur : il évolue avec les niveaux réussis et gagne un pouvoir par exercice.
//
// - Points d'évolution = niveaux réussis, tous exercices confondus. On compte le meilleur niveau atteint :
//   le compagnon ne régresse donc jamais, et refaire un niveau facile ne le fait pas grandir.
// - `profile.companionStage` est le stade affiché, celui dont l'enfant a déjà vu la cérémonie.
//   S'il est en retard sur ses points, la cérémonie est à jouer (`evolutionPending`).
import { store } from './storage.js';
import { medalTier } from './adaptive.js';
import { CREATURE_BY_ID, CREATURES, STAGES, POWERS, creatureSVG } from './avatars.js';
import { CATEGORIES } from './exercises/index.js';
import { h, esc, modal, confetti } from './ui.js';
import { sfxPop, sfxLevelUp } from './audio.js';

/** Niveaux réussis dans un exercice : ceux qu'on a dépassés, plus le dernier s'il est maîtrisé. */
export function levelsPassed(profile, cat) {
  const t = profile.progress[cat.id];
  if (!t) return 0;
  return Math.min(cat.levels.length, Math.max(t.best || 0, t.level || 0) + (t.mastered ? 1 : 0));
}

export function evolutionPoints(profile) {
  return CATEGORIES.reduce((n, c) => n + levelsPassed(profile, c), 0);
}

/** Stade (0 à 3) correspondant à un nombre de niveaux réussis. */
export function stageForPoints(points) {
  let stage = 0;
  STAGES.forEach((s, i) => { if (points >= s.need) stage = i; });
  return stage;
}

/** Prochain stade et nombre de niveaux qui manquent, ou null pour un Maestro. */
export function nextEvolution(profile) {
  const points = evolutionPoints(profile);
  const next = STAGES[stageForPoints(points) + 1];
  return next ? { stage: next, missing: next.need - points } : null;
}

/** Phrase d'encouragement vers la prochaine évolution. */
export function evolutionText(profile) {
  const next = nextEvolution(profile);
  if (!next) return 'Dernière forme atteinte ! ✨';
  const s = next.missing > 1 ? 'x' : '';
  return `Encore ${next.missing} niveau${s} à réussir avant sa prochaine évolution`;
}

/** Avancement entre le stade actuel et le suivant, de 0 à 1. */
export function evolutionProgress(profile) {
  const points = evolutionPoints(profile);
  const stage = stageForPoints(points);
  const next = STAGES[stage + 1];
  return next ? (points - STAGES[stage].need) / (next.need - STAGES[stage].need) : 1;
}

export function evolutionPending(profile) {
  return stageForPoints(evolutionPoints(profile)) > profile.companionStage;
}

/** Médaille (0 à 5) de chaque exercice, c'est-à-dire la force de chaque pouvoir. */
export function companionPowers(profile) {
  return Object.fromEntries(CATEGORIES.map((c) => [c.id, medalTier(profile.progress[c.id], c.levels.length)]));
}

export function powerOf(catId) {
  return POWERS.find((p) => p.id === catId);
}

export function companionName(profile) {
  return (CREATURE_BY_ID[profile.companion] || CREATURES[0]).name;
}

/** Le compagnon du joueur tel qu'il est maintenant : stade, pouvoirs et tenue (chaque option peut être remplacée). */
export function companionSVG(profile, opts = {}) {
  return creatureSVG(profile.companion, {
    accessory: profile.accessory,
    stage: profile.companionStage,
    powers: companionPowers(profile),
    ...opts,
  });
}

/** Avatar d'un profil : photo si présente, sinon le compagnon (sans ses pouvoirs en tout petit : illisibles). */
export function avatarHTML(profile, size = 64) {
  if (profile.photo) return `<img class="avatar-photo" src="${profile.photo}" width="${size}" height="${size}" alt="${esc(profile.name)}">`;
  return companionSVG(profile, size < 80 ? { size, powers: null } : { size });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Cérémonie d'évolution : il frémit, devient une silhouette de lumière, puis apparaît sous sa nouvelle forme.
 * Passe par chaque stade entre `from` et `to`. Se résout quand l'enfant ferme la fenêtre ;
 * ne se résout pas si on quitte l'écran avant (la cérémonie sera alors rejouée).
 * @param {(stage:number, opts?:object) => string} draw dessine le compagnon à un stade donné
 */
export async function playEvolution({ name, from, to, draw }) {
  const stagebox = h('div', { class: 'evolution-stage', html: draw(from) });
  const text = h('p', { class: 'evolution-text', 'aria-live': 'polite' }, 'Oh ? Quelque chose se passe…');
  const closed = modal({
    body: h('div', { class: 'evolution' }, stagebox, text),
    actions: [{ label: 'Trop bien !', value: true }],
    cls: 'busy',
    dismissable: false,
  });
  let over = false;
  closed.then(() => { over = true; });
  const gone = () => over || !stagebox.isConnected;
  const anim = (cls) => { stagebox.firstElementChild.setAttribute('class', `creature ${cls}`); };

  for (let stage = from + 1; stage <= to; stage++) {
    await wait(stage === from + 1 ? 500 : 1300);
    if (gone()) return closed;
    anim('evo-glow');
    sfxPop();
    await wait(1600);
    if (gone()) return closed;
    anim('evo-flash');
    await wait(900);
    if (gone()) return closed;
    stagebox.innerHTML = draw(stage, { mood: 'happy' });
    anim('evo-born');
    sfxLevelUp();
    confetti(stage === to ? 90 : 40);
    text.textContent = `${name} est devenu ${STAGES[stage].name} !`;
  }
  const box = stagebox.closest('.modal');
  box.classList.remove('busy');
  box.querySelector('.modal-actions .btn')?.focus({ preventScroll: true });
  return closed;
}

/** Joue la cérémonie si le joueur a passé un palier, puis retient le nouveau stade. Renvoie vrai si elle a eu lieu. */
export async function celebrateEvolution(profile) {
  if (!evolutionPending(profile)) return false;
  const to = stageForPoints(evolutionPoints(profile));
  await playEvolution({
    name: companionName(profile),
    from: profile.companionStage,
    to,
    draw: (stage, opts) => companionSVG(profile, { size: '100%', stage, ...opts }),
  });
  profile.companionStage = to;
  store.save();
  return true;
}
