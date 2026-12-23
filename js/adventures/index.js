// Catalogue des aventures. Pour en ajouter une : créer un fichier comme gaule.js, puis l'inscrire dans ADVENTURES
// (et dans CORE de sw.js pour le hors-ligne). Le moteur (js/screens/adventure.js) fait tout le reste.
import gaule from './gaule.js';
import egypte from './egypte.js';

export const ADVENTURES = [gaule, egypte];
export const ADVENTURE_BY_ID = Object.fromEntries(ADVENTURES.map((a) => [a.id, a]));

/** Idées d'aventures en préparation, montrées en silhouette dans la liste. */
export const COMING = [
  { emoji: '🌸', title: 'Voyage au Japon' },
  { emoji: '📚', title: 'La bibliothèque enchantée' },
  { emoji: '💀', title: 'Le bal des squelettes' },
  { emoji: '🪶', title: 'Les flûtes d’Amérique du Nord' },
  { emoji: '🏛️', title: 'La Grèce des Muses' },
  { emoji: '🪷', title: 'L’Inde des ragas' },
];

const FIRST_BONUS = 5; // ♪ offertes la première fois qu'on réussit une étape

export function adventureState(profile, adv) {
  const s = profile.adventures[adv.id];
  return { ...s, done: Array.isArray(s?.done) ? s.done.filter((id) => adv.steps.some((x) => x.id === id)) : [] };
}

export function isStepDone(profile, adv, step) {
  return adventureState(profile, adv).done.includes(step.id);
}

/** Étape en cours : la première pas encore réussie (null quand l'aventure est terminée). */
export function currentStep(profile, adv) {
  const { done } = adventureState(profile, adv);
  return adv.steps.find((s) => !done.includes(s.id)) || null;
}

/** On peut entrer dans l'étape en cours et rejouer les étapes réussies, pas sauter plus loin. */
export function canEnter(profile, adv, step) {
  return isStepDone(profile, adv, step) || currentStep(profile, adv) === step;
}

export function isAdventureDone(profile, advId) {
  const adv = ADVENTURE_BY_ID[advId];
  return !!adv && !currentStep(profile, adv);
}

/**
 * Note une étape réussie.
 * @returns {{first:boolean, finished:boolean, bonus:number}} finished : cette étape vient de terminer l'aventure
 */
export function completeStep(profile, adv, step) {
  const s = adventureState(profile, adv);
  const first = !s.done.includes(step.id);
  if (first) s.done.push(step.id);
  profile.adventures[adv.id] = s;
  const bonus = first ? FIRST_BONUS : 0;
  profile.notes += bonus;
  return { first, finished: first && !currentStep(profile, adv), bonus };
}
