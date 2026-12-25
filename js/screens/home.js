// Menu principal : compagnon, catégories d'exercices, médailles.
import { store, bestChrono } from '../storage.js';
import { STAGES } from '../avatars.js';
import { avatarHTML, celebrateEvolution, companionName, companionSVG, evolutionPending, evolutionProgress, evolutionText } from '../companion.js';
import { medalTier, levelProgress, MEDALS } from '../adaptive.js';
import { CATEGORIES } from '../exercises/index.js';
import { CHRONO_CATEGORIES } from './chrono.js';
import { ICONS } from '../exercises/common.js';
import { ADVENTURES, adventureState, currentStep } from '../adventures/index.js';
import { FLOOR_COUNT, height, towerOf } from '../tower/state.js';
import { bestMemory, lengthText } from '../memory.js';
import { DRUM_ICON, rhythmTotal } from '../rhythm.js';
import { h, pick, animate, medalSVG, progressBar, iconButton } from '../ui.js';
import { playNote } from '../audio.js';

function greeting(name) {
  const hour = new Date().getHours();
  const fr = hour < 12 ? 'Bonjour' : hour < 18 ? 'Coucou' : 'Bonsoir';
  const ja = hour < 11 ? 'おはよう' : hour < 18 ? 'こんにちは' : 'こんばんは';
  return [`${fr} ${name} !`, `${ja}！`];
}

export function renderHome({ app, navigate, onCleanup }) {
  const p = store.profile;

  // Suggestion : la catégorie la moins travaillée récemment (hors chant si jamais essayé ? non : toutes).
  const suggested = [...CATEGORIES].sort((a, b) => (p.progress[a.id]?.last || 0) - (p.progress[b.id]?.last || 0))[0];

  const topbar = h('div', { class: 'topbar' },
    h('button', { class: 'player-chip', type: 'button', title: 'Changer de joueur', onclick: () => navigate('#/profiles') },
      h('span', { html: avatarHTML(p, 46) }), p.name),
    h('span', { class: 'chip notes', title: 'Notes gagnées' }, `♪ ${p.notes}`),
    p.streak.days > 1 ? h('span', { class: 'chip streak', title: 'Jours d’affilée' }, `🔥 ${p.streak.days} jours`) : null,
    h('div', { class: 'spacer' }),
    iconButton('Mes progrès', '📊', () => navigate('#/progress')),
    iconButton('Mon profil', '🎨', () => navigate('#/edit')),
    iconButton('Réglages', '⚙️', () => navigate('#/settings')));

  const [g1, g2] = greeting(p.name);
  const bubble = h('div', { class: 'bubble' }, g1, ' ', h('span', { class: 'ja' }, g2), h('br'),
    `Aujourd’hui, on essaie « ${suggested.title} » ?`);
  const companion = h('div', { class: 'companion idle-bob', title: 'Clique-moi !', role: 'button', tabindex: '0', html: companionSVG(p, { size: '100%' }) });
  const tickle = () => {
    companion.innerHTML = companionSVG(p, { mood: 'happy', size: '100%' });
    animate(companion, 'anim-jump');
    const m = pick([60, 62, 64, 65, 67, 69, 71, 72]);
    playNote(m, { dur: 0.8, vel: 0.5, quiet: true });
    bubble.textContent = pick(['Hihi, ça chatouille !', 'La la la ♪', 'On joue ?', 'くすぐったい！', 'Je t’aime bien !', 'Do, ré, mi… ♪']);
    animate(bubble, 'pop');
    setTimeout(() => { companion.innerHTML = companionSVG(p, { size: '100%' }); }, 900);
  };
  companion.addEventListener('click', tickle);
  companion.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tickle(); } });

  const evolution = h('button', { class: 'evo-chip', type: 'button', title: 'Voir ses évolutions et ses pouvoirs', onclick: () => navigate('#/companion') },
    h('span', { class: 'evo-chip-name' }, `${companionName(p)} · ${STAGES[p.companionStage].name}`, h('span', { 'aria-hidden': 'true' }, ' ›')),
    progressBar(evolutionProgress(p), 'Vers la prochaine évolution'),
    h('span', { class: 'evo-chip-text' }, evolutionText(p)));

  const cards = CATEGORIES.map((c) => {
    const t = p.progress[c.id];
    const level = t?.level ?? 0;
    const tier = medalTier(t, c.levels.length);
    return h('button', { class: 'cat-card', type: 'button', style: `--c:${c.color}`, onclick: () => navigate(`#/play/${c.id}`) },
      c === suggested ? h('span', { class: 'badge' }, 'Suggestion ✨') : null,
      h('div', { class: 'cat-icon', html: c.icon }),
      h('div', {}, h('div', { class: 'cat-title' }, c.title), h('div', { class: 'cat-sub' }, c.subtitle)),
      h('div', { class: 'medal-slot', html: `${medalSVG(tier, 44)}<span>${MEDALS[tier].name}</span>` }),
      h('div', { class: 'cat-foot' },
        h('div', { class: 'cat-level' }, `Niveau ${level + 1}/${c.levels.length} · ${c.levels[level].name}`),
        progressBar(t?.mastered ? 1 : t ? levelProgress(t) : 0, 'Progression')));
  });

  // Aventure en cours : la première pas encore terminée. Une aventure jamais ouverte est annoncée, et la carte mène à la liste.
  const adv = ADVENTURES.find((a) => currentStep(p, a)) || ADVENTURES.at(-1);
  const fresh = ADVENTURES.find((a) => !adventureState(p, a).done.length);
  const advStep = currentStep(p, adv);
  const advDone = adventureState(p, adv).done.length;
  const adventure = h('button', { class: 'cat-card adv-home', type: 'button', style: `--c:${adv.color}`, onclick: () => navigate(fresh || !advStep ? '#/adventure' : `#/adventure/${adv.id}`) },
    fresh ? h('span', { class: 'badge' }, advDone ? `Nouveau : ${fresh.title} ✨` : 'Nouveau ✨') : null,
    h('div', { class: 'cat-icon', html: adv.icon }),
    h('div', { class: 'adv-home-text' }, h('div', { class: 'cat-title' }, 'Aventure'), h('div', { class: 'cat-sub' }, advStep ? `${adv.title} · ${companionName(p)} part en voyage avec toi !` : `${companionName(p)} adore retourner voir ses amis !`)),
    h('div', { class: 'cat-foot' },
      h('div', { class: 'cat-level' }, advStep ? `Prochaine étape : ${advStep.name}` : `${ADVENTURES.length} aventures terminées ! 🏆`),
      progressBar(advDone / adv.steps.length, 'Étapes de l’aventure')));

  const records = CHRONO_CATEGORIES.map((c) => ({ c, r: bestChrono(p, c.id) })).filter((x) => x.r);
  const chrono = h('button', { class: 'cat-card', type: 'button', style: '--c:#f5a524', onclick: () => navigate('#/chrono') },
    h('div', { class: 'cat-icon', html: ICONS.chrono }),
    h('div', {}, h('div', { class: 'cat-title' }, 'Défi chrono'), h('div', { class: 'cat-sub' }, '60 secondes pour lire ou reconnaître un maximum de notes')),
    h('div', { class: 'cat-foot' }, records.length
      ? records.map((x) => h('div', { class: 'cat-level' }, `🏆 ${x.r.best} · ${x.c.title} (niveau ${x.r.level + 1})`))
      : h('div', { class: 'cat-level' }, 'Bats ton propre record ⏱')));

  const recall = bestMemory(p);
  const memory = h('button', { class: 'cat-card', type: 'button', style: '--c:#2fb98a', onclick: () => navigate('#/memory') },
    recall ? null : h('span', { class: 'badge' }, 'Nouveau ✨'),
    h('div', { class: 'cat-icon', html: ICONS.memory }),
    h('div', {}, h('div', { class: 'cat-title' }, 'Mémoire musicale'), h('div', { class: 'cat-sub' }, 'Rejouer une mélodie ou un rythme qui s’allonge à chaque fois')),
    h('div', { class: 'cat-foot' }, h('div', { class: 'cat-level' }, recall ? `🏆 ${lengthText(recall.level, recall.step, recall.best)} · ${recall.level.name}` : 'Jusqu’où iras-tu ?')));

  const stars = rhythmTotal(p);
  const rhythm = h('button', { class: 'cat-card', type: 'button', style: '--c:#ff7f6b', onclick: () => navigate('#/rhythm') },
    stars.won ? null : h('span', { class: 'badge' }, 'Nouveau ✨'),
    h('div', { class: 'cat-icon', html: DRUM_ICON }),
    h('div', {}, h('div', { class: 'cat-title' }, 'Jeux de rythme'), h('div', { class: 'cat-sub' }, 'Taper avec la musique, qui tourne en boucle')),
    h('div', { class: 'cat-foot' }, h('div', { class: 'cat-level' }, stars.won ? `⭐ ${stars.won} étoiles sur ${stars.total}` : 'Tape, tape, tape ! 🥁')));

  const t = towerOf(p);
  const lights = Object.keys(t.lit).length;
  const tower = h('button', { class: 'cat-card', type: 'button', style: '--c:#8a6fe0', onclick: () => navigate('#/tower') },
    lights ? null : h('span', { class: 'badge' }, 'Nouveau ✨'),
    h('div', { class: 'cat-icon', html: ICONS.tower }),
    h('div', {}, h('div', { class: 'cat-title' }, 'La tour du savoir'), h('div', { class: 'cat-sub' }, 'Tout savoir sur la musique, étage par étage')),
    h('div', { class: 'cat-foot' },
      h('div', { class: 'cat-level' }, t.done ? `Terminée ! 👑 ${height(p)} mètres` : t.floors.length ? `${height(p)} mètres · ${t.floors.length} étage${t.floors.length > 1 ? 's' : ''} sur ${FLOOR_COUNT}` : lights ? `${lights} fenêtre${lights > 1 ? 's' : ''} allumée${lights > 1 ? 's' : ''}` : 'Pose ton premier étage !'),
      progressBar(t.floors.length / FLOOR_COUNT, 'Étages de la tour')));

  const piano = h('button', { class: 'cat-card', type: 'button', style: '--c:#ff9a62', onclick: () => navigate('#/piano') },
    h('div', { class: 'cat-icon', html: ICONS.piano }),
    h('div', {}, h('div', { class: 'cat-title' }, 'Piano libre'), h('div', { class: 'cat-sub' }, 'Jouer, écouter et voir les notes sur la portée')),
    h('div', { class: 'cat-foot' }, h('div', { class: 'cat-level' }, 'Pour découvrir et s’amuser 🎹')));

  const concert = h('button', { class: 'cat-card', type: 'button', style: '--c:#e36fc6', onclick: () => navigate('#/library') },
    h('div', { class: 'cat-icon', html: ICONS.concert }),
    h('div', {}, h('div', { class: 'cat-title' }, 'Salle de concert'), h('div', { class: 'cat-sub' }, 'Écouter Bach, Mozart, Chopin, Debussy… avec la partition')),
    h('div', { class: 'cat-foot' }, h('div', { class: 'cat-level' }, 'Grands compositeurs · Morceaux d’étude · Mes morceaux')));

  app.append(topbar,
    h('div', { class: 'home-hero' }, companion, h('div', { class: 'home-hero-side' }, bubble, evolution)),
    h('div', { class: 'cat-grid' }, adventure, tower, cards, rhythm, memory, chrono, piano, concert));

  // Palier passé (à l'instant, ou avant que l'évolution existe) : place à la cérémonie !
  if (evolutionPending(p)) {
    const t = setTimeout(async () => { if (await celebrateEvolution(p)) navigate('#/home'); }, 700);
    onCleanup(() => clearTimeout(t));
  }
}
