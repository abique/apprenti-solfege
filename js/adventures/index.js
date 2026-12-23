// Catalogue des aventures. Pour en ajouter une : créer <id>.js (l'histoire) et kits/<id>.js (ses instruments, ses bruits…),
// puis l'inscrire dans ADVENTURES (et ses fichiers dans CORE de sw.js pour le hors-ligne). Le moteur
// (js/screens/adventure.js) fait tout le reste. Une aventure en préparation exporte null : elle reste dans « Bientôt ».
import gaule from './gaule.js';
import egypte from './egypte.js';
import japon from './japon.js';
import bibliotheque from './bibliotheque.js';
import squelettes from './squelettes.js';
import amerique from './amerique.js';
import grece from './grece.js';
import inde from './inde.js';
import cristal from './cristal.js';

export const ADVENTURES = [gaule, egypte, japon, bibliotheque, squelettes, amerique, grece, inde, cristal].filter(Boolean);
export const ADVENTURE_BY_ID = Object.fromEntries(ADVENTURES.map((a) => [a.id, a]));

/** Idées d'aventures en préparation, montrées en silhouette dans la liste. */
const IDEAS = [
  { id: 'japon', emoji: '🌸', title: 'Voyage au Japon' },
  { id: 'bibliotheque', emoji: '📚', title: 'La bibliothèque enchantée' },
  { id: 'squelettes', emoji: '💀', title: 'Le bal des squelettes' },
  { id: 'amerique', emoji: '🪶', title: 'Les flûtes d’Amérique du Nord' },
  { id: 'grece', emoji: '🏛️', title: 'La Grèce des Muses' },
  { id: 'inde', emoji: '🪷', title: 'L’Inde des ragas' },
  { id: 'cristal', emoji: '💎', title: 'La grotte de cristal' },
];
export const COMING = IDEAS.filter((x) => !ADVENTURE_BY_ID[x.id]);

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
