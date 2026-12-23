// Le « kit » d'une aventure : tout ce qu'elle ajoute à l'appli en plus de son histoire (instruments, gammes, bruits
// de décor, tenue, sons de la Mémoire musicale, type de défi inédit, style). Une aventure tient ainsi dans ses propres
// fichiers : js/adventures/<id>.js (l'histoire) et js/adventures/kits/<id>.js (le kit, importé en premier par l'histoire).
import { INSTRUMENTS, STRINGS } from '../instruments.js';
import { EVENTS, PLACES } from '../ambience.js';
import { ACCESSORIES } from '../avatars.js';
import { CHALLENGES } from './challenges.js';
import { MODES } from './score.js';

/** Sons et gammes que les kits ajoutent à la Mémoire musicale (lus par js/memory.js). */
export const KIT_MEMORY = { sounds: [], levels: [] };
/** Défis inédits qui sont des jeux de rythme en boucle : ils se rejouent dans « Jeux de rythme » (js/rhythm.js). */
export const KIT_RHYTHMS = [];

function add(into, items = {}, what, id) {
  for (const [name, value] of Object.entries(items)) {
    if (Object.hasOwn(into, name)) throw new Error(`Kit ${id} : ${what} « ${name} » existe déjà`);
    into[name] = value;
  }
}

/**
 * @param {{
 *   id: string,                      identifiant de l'aventure
 *   strings?: object,                réglages de cordes pincées (voir STRINGS), pour plucked()
 *   instruments?: object,            { nom: (midi, { delay, dur, vel, to, quiet, kind }) => instant de début }
 *   modes?: object,                  { nom: demi-tons de chaque degré } ; toute longueur (5 notes, 7 notes…)
 *   events?: object, places?: object bruits de décor (voir ambience.js) ; noms commençant par l'id de l'aventure
 *   accessory?: {id:string, name:string, svg:string, onBody?:boolean, coversEyes?:boolean}
 *                                    tenue gagnée à la fin (repère 120 × 120 des créatures). onBody : elle ne monte pas
 *                                    avec la tête (collier) ; coversEyes : coiffe d'où dépassent les yeux de la grenouille
 *   memory?: {sounds?:object[], levels?:object[]},   voir js/memory.js ; unlock : l'étape qui les fait gagner ;
 *                                    d'une gamme, sound : l'instrument « Automatique », style : 'simple' ou 'vif' (melody.js)
 *   challenges?: object,             { type: (api, spec, level) => void }, voir challenges.js
 *   rhythms?: string[],              ceux de ces défis qui sont des jeux de rythme (rhythmGame) : rejouables à part
 *   css?: string,                    style des pads (.pads-<instrument>) et du défi inédit
 * }} kit
 */
export function registerKit({ id, strings, instruments, modes, events, places, accessory, memory, challenges, rhythms = [], css }) {
  add(STRINGS, strings, 'la corde', id);
  add(INSTRUMENTS, instruments, 'l’instrument', id);
  add(MODES, modes, 'la gamme', id);
  add(EVENTS, events, 'le bruit', id);
  add(PLACES, places, 'le lieu', id);
  add(CHALLENGES, challenges, 'le défi', id);
  if (accessory) {
    if (ACCESSORIES.some((a) => a.id === accessory.id)) throw new Error(`Kit ${id} : la tenue « ${accessory.id} » existe déjà`);
    ACCESSORIES.push({ need: 0, adventure: id, ...accessory });
  }
  KIT_RHYTHMS.push(...rhythms);
  KIT_MEMORY.sounds.push(...(memory?.sounds || []));
  KIT_MEMORY.levels.push(...(memory?.levels || []));
  if (css && typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.dataset.kit = id;
    style.textContent = css;
    document.head.append(style);
  }
}
