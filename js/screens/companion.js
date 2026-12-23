// Fiche du compagnon : ses évolutions (les suivantes en silhouette mystère) et ses pouvoirs musicaux.
import { store } from '../storage.js';
import { STAGES } from '../avatars.js';
import { CATEGORIES } from '../exercises/index.js';
import { MEDALS } from '../adaptive.js';
import { companionName, companionPowers, companionSVG, evolutionText, evolutionProgress, levelsPassed, powerOf } from '../companion.js';
import { h, medalSVG, progressBar, BACK_ICON } from '../ui.js';

export function renderCompanion({ app, navigate }) {
  const p = store.profile;
  const name = companionName(p);
  const powers = companionPowers(p);

  const path = STAGES.map((s, i) => {
    const state = i === p.companionStage ? 'now' : i < p.companionStage ? 'past' : 'future';
    // Les stades sont dessinés sans pouvoirs ni tenue : on voit bien la forme elle-même.
    const svg = companionSVG(p, { stage: i, powers: null, accessory: 'none', size: '100%' });
    return h('li', { class: `evo-step ${state}`, 'aria-current': state === 'now' ? 'step' : null },
      h('div', { class: 'evo-figure' }, h('div', { html: svg, 'aria-hidden': state === 'future' ? 'true' : null }), state === 'future' ? h('span', { class: 'evo-mystery' }, '?') : null),
      h('div', { class: 'evo-name' }, s.name),
      h('div', { class: 'evo-need' }, s.need ? `${s.need} niveaux` : 'Au début'));
  });

  const rows = CATEGORIES.map((c) => {
    const tier = powers[c.id];
    const power = powerOf(c.id);
    return h('button', {
      class: `power-row ${tier ? '' : 'locked'}`, type: 'button', style: `--c:${c.color}`, title: `Jouer à « ${c.title} »`,
      onclick: () => navigate(`#/play/${c.id}`),
    },
    h('div', { class: 'cat-icon', html: c.icon }),
    h('div', { class: 'power-text' },
      h('strong', {}, power.name),
      h('span', {}, tier ? `${power.desc.charAt(0).toUpperCase()}${power.desc.slice(1)}` : `Passe au niveau 2 de «\u00a0${c.title}\u00a0» pour le débloquer`)),
    h('div', { class: 'power-medal' },
      h('div', { html: medalSVG(tier, 38) }),
      h('span', {}, tier ? MEDALS[tier].name : `${levelsPassed(p, c)}/${c.levels.length}`)));
  });

  app.append(
    h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour', html: BACK_ICON, onclick: () => navigate('#/home') }),
      h('h1', { style: 'font-size:1.6rem' }, `${name}, le compagnon de ${p.name}`)),
    h('section', { class: 'card evo-card' },
      h('div', { class: 'evo-now idle-bob', html: companionSVG(p, { mood: 'happy', size: '100%' }) }),
      h('div', { class: 'evo-side' },
        h('h2', {}, STAGES[p.companionStage].name),
        progressBar(evolutionProgress(p), 'Vers la prochaine évolution'),
        h('p', { style: 'margin:0;font-weight:800' }, evolutionText(p)),
        h('p', { class: 'muted', style: 'margin:0' }, `Chaque niveau réussi, dans n’importe quel exercice, fait grandir ${name}. Il ne redescend jamais.`),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => navigate('#/edit') }, '🎨 Changer de compagnon ou de tenue'))),
    h('section', { class: 'card evo-section' },
      h('h2', {}, 'Ses évolutions'),
      h('ol', { class: 'evo-path' }, path)),
    h('section', { class: 'card evo-section' },
      h('h2', {}, 'Ses pouvoirs musicaux'),
      h('p', { class: 'muted', style: 'margin:0' }, 'Chaque exercice lui donne un pouvoir, de la couleur de ta médaille.'),
      h('div', { class: 'power-rows' }, rows)),
  );
}
