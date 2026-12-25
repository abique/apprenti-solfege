// Ce que la tour retient pour chaque enfant. Rien n'est jamais perdu : une erreur ne retire ni fenêtre, ni étage.
// profile.tower = {
//   lit: { 'étage/savoir': date }   fenêtres allumées
//   good: { 'étage/savoir': n }     bonnes réponses déjà données, avant que la fenêtre s'allume
//   floors: [étages construits, de bas en haut], gold: [étages refaits sans faute],
//   riddles: [énigmes résolues], done: date de la fin du sommet (0 : pas encore)
// }

export const FLOOR_COUNT = 16;
export const RIDDLE_COUNT = 8;
/** Bonnes réponses pour allumer une fenêtre. */
export const GOOD_PER_WINDOW = 2;
export const METERS_PER_FLOOR = 3;
/** La tenue gagnée au sommet. */
export const TOWER_HAT = 'tourelle';

export function towerOf(profile) {
  const t = profile.tower || {};
  profile.tower = { lit: {}, good: {}, floors: [], gold: [], riddles: [], done: 0, ...t };
  return profile.tower;
}
const keyOf = (floor, savoir) => `${floor.id}/${savoir.id}`;
export const isLit = (profile, floor, savoir) => keyOf(floor, savoir) in towerOf(profile).lit;
export const isBuilt = (profile, floor) => towerOf(profile).floors.includes(floor.id);
export const isGold = (profile, floor) => towerOf(profile).gold.includes(floor.id);
export const litCount = (profile, floor) => floor.savoirs.filter((s) => isLit(profile, floor, s)).length;
export const height = (profile) => towerOf(profile).floors.length * METERS_PER_FLOOR;
export const summitOpen = (profile) => towerOf(profile).floors.length >= FLOOR_COUNT;
export const doorOpen = (profile) => summitOpen(profile) && towerOf(profile).riddles.length >= RIDDLE_COUNT;
export const towerDone = (profile) => Boolean(profile?.tower?.done);

/**
 * Une bonne réponse sur un savoir.
 * @returns {{ window:boolean, floor:boolean, summit:boolean, notes:number }} ce qui vient d'arriver
 */
export function rightAnswer(profile, floor, savoir, now = Date.now()) {
  const t = towerOf(profile);
  const key = keyOf(floor, savoir);
  const news = { window: false, floor: false, summit: false, notes: 0 };
  if (key in t.lit) return news;
  t.good[key] = (t.good[key] || 0) + 1;
  if (t.good[key] < GOOD_PER_WINDOW) return news;
  delete t.good[key];
  t.lit[key] = now;
  news.window = true;
  news.notes = 1;
  if (litCount(profile, floor) === floor.savoirs.length && !t.floors.includes(floor.id)) {
    t.floors.push(floor.id);
    news.floor = true;
    news.summit = t.floors.length === FLOOR_COUNT;
    news.notes += 5;
  }
  profile.notes += news.notes;
  return news;
}
/** Bonnes réponses qu'il manque à un savoir (0 : la fenêtre est allumée). */
export const goodLeft = (profile, floor, savoir) => (isLit(profile, floor, savoir) ? 0 : GOOD_PER_WINDOW - (towerOf(profile).good[keyOf(floor, savoir)] || 0));

/** Un étage déjà construit, refait sans une seule erreur, devient doré. @returns {number} ♪ gagnées */
export function gild(profile, floor) {
  const t = towerOf(profile);
  if (!t.floors.includes(floor.id) || t.gold.includes(floor.id)) return 0;
  t.gold.push(floor.id);
  profile.notes += 3;
  return 3;
}
export function solveRiddle(profile, riddle) {
  const t = towerOf(profile);
  if (t.riddles.includes(riddle.id)) return 0;
  t.riddles.push(riddle.id);
  profile.notes += 5;
  return 5;
}
/** La dernière porte. @returns {number} ♪ gagnées (0 si elle était déjà ouverte) */
export function finishTower(profile, now = Date.now()) {
  const t = towerOf(profile);
  if (t.done) return 0;
  t.done = now;
  profile.notes += 50;
  return 50;
}
