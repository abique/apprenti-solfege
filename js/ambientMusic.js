// Musique d'ambiance des aventures : elle s'invente en jouant, doucement, avec la gamme et les instruments du lieu.
// Elle avance par « chapitres » de 15 à 40 secondes, séparés par des silences. D'un chapitre à l'autre, l'instrument,
// les phrases et la manière changent : on ne réentend donc jamais tout à fait la même chose.
//
// Une aventure la décrit dans son champ `music` ; `music.steps[<étape>]` change une partie des réglages pour une étape :
//   level           volume d'ensemble (1 par défaut), pour que toutes les aventures soient aussi discrètes
//   mode, tonic     la gamme (voir MODES dans score.js) et la note du degré 1
//   pulse, bar      durée d'une pulsation (secondes), pulsations par mesure
//   leads           [[instrument, force, octave en demi-tons], …] : qui chante, à tour de rôle
//   cells           petites phrases en degrés, écrites comme pour modeTune : '1:2 3 5:3' (« ~ » glisse, « - » se tait)
//   kinds           manières possibles, voir KINDS ; répéter un nom le rend plus fréquent
//   ostinato        accompagnement : [{ instrument, vel, octave, cell }] ou { instrument, vel, hits: 'X--x--' }
//   steady          true : l'accompagnement ne s'arrête pas pendant les chapitres (tanpura)
//   pad             { kind, chords: [[degrés], …], octave, vel } : le fond tenu, voir PADS
//   rest            [min, max] secondes de silence entre deux chapitres
import { getCtx, makeVoice, startSources } from './audio.js';
import { freqOfMidi } from './music.js';
import { filter, gain, osc, playInstrument } from './instruments.js';
import { MODES } from './adventures/score.js';

/**
 * Les manières de jouer un chapitre.
 *   seul : une voix ; duo : deux voix se répondent ; berce : la voix sur son accompagnement ; calme : quelques notes longues ;
 *   echo : chaque phrase revient de loin ; canon : l'autre voix la reprend ; marche : elle monte d'un degré à chaque fois ;
 *   trois : la même phrase trois fois.
 */
export const KINDS = ['seul', 'duo', 'berce', 'calme', 'echo', 'canon', 'marche', 'trois'];

const DEFAULTS = { bar: 8, pulse: 0.42, level: 1, kinds: ['seul', 'duo', 'berce', 'calme'], ostinato: [], rest: [6, 13] };

/** Lit une petite phrase en degrés. @returns {{notes:{deg:number, to:?number, at:number, len:number}[], beats:number}} */
export function readCell(text) {
  let at = 0;
  const notes = [];
  for (const token of text.trim().split(/[\s|]+/)) {
    const [name, len = '1'] = token.split(':');
    const [deg, to] = name.split('~').map(Number);
    if (!(Number(len) > 0) || (name !== '-' && !Number.isInteger(deg))) throw new Error(`Phrase d’ambiance illisible : ${token}`);
    if (name !== '-') notes.push({ deg, to: to ?? null, at, len: Number(len) });
    at += Number(len);
  }
  return { notes, beats: at };
}

export function degreeToMidi(mode, tonic, deg) {
  const scale = MODES[mode];
  const n = scale.length;
  const i = deg - 1;
  return tonic + scale[((i % n) + n) % n] + 12 * Math.floor(i / n);
}

/** Réglages complets d'une étape : ceux de l'aventure, puis les siens. */
export const ambientSpec = (adv, step) => adv.music && { ...DEFAULTS, ...adv.music, ...adv.music.steps?.[step?.id] };

/** Vrai si la phrase finit « à la maison », sur la tonique. */
export function endsHome(text, mode) {
  const last = readCell(text).notes.at(-1);
  return ((last.to ?? last.deg) - 1) % MODES[mode].length === 0;
}

/** Change un détail d'une phrase, pour qu'elle ne revienne pas à l'identique. */
function vary({ notes, beats }, rnd, home) {
  const list = notes.map((n) => ({ ...n }));
  const way = rnd();
  if (way < 0.2 && list.length > 4 && !home) {
    // On s'arrête au milieu, en suspens.
    const cut = list.slice(0, Math.ceil(list.length / 2));
    cut.at(-1).len = Math.max(3, cut.at(-1).len * 2);
    return { notes: cut, beats: cut.at(-1).at + cut.at(-1).len };
  }
  if (way < 0.45) {
    // Une note longue fait un détour par sa voisine.
    const long = list.filter((n, i) => n.len >= 2 && n.to == null && i < list.length - 1);
    const n = long[Math.floor(rnd() * long.length)];
    if (n) {
      const third = n.len / 4;
      list.push({ deg: n.deg + 1, to: null, at: n.at + n.len - 2 * third, len: third }, { deg: n.deg, to: null, at: n.at + n.len - third, len: third });
      n.len -= 2 * third;
      list.sort((a, b) => a.at - b.at);
    }
  } else if (way < 0.65) {
    list.at(-1).len += 2;
    return { notes: list, beats: beats + 2 };
  }
  return { notes: list, beats };
}

/**
 * Invente un chapitre. Fonction pure (le hasard vient de `rnd`), pour pouvoir la vérifier.
 * @param {object} spec  réglages complets (ambientSpec)
 * @param {{kind:string, lead:string, cells:string[]}|null} last  le chapitre d'avant, à ne pas répéter
 * @returns {{kind:string, lead:string, cells:string[], seconds:number, rest:number,
 *   notes:{instrument:string, midi:number, to:?number, at:number, dur:number, vel:number, voice:boolean}[]}}
 */
export function composeChapter(spec, rnd = Math.random, last = null) {
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const other = (list, same) => { const rest = list.filter((x) => !same(x)); return pick(rest.length ? rest : list); };
  const { bar, pulse } = spec;
  const kind = other(spec.kinds, (k) => k === last?.kind);
  const lead = other(spec.leads, ([name]) => name === last?.lead);
  const second = other(spec.leads, (l) => l === lead);
  const used = [];
  const notes = [];
  const sing = ([instrument, vel = 0.5, octave = 0], { notes: list }, start, { force = 1, shift = 0 } = {}) => {
    for (const n of list) {
      notes.push({
        instrument, voice: true,
        midi: degreeToMidi(spec.mode, spec.tonic, n.deg + shift) + octave,
        to: n.to == null ? null : degreeToMidi(spec.mode, spec.tonic, n.to + shift) + octave,
        at: (start + n.at) * pulse + rnd() * 0.035,
        dur: n.len * pulse,
        vel: vel * force * (0.82 + rnd() * 0.3),
      });
    }
  };
  const choose = (home) => {
    const fresh = spec.cells.filter((x) => !used.includes(x) && !last?.cells.includes(x));
    const wanted = (list) => list.filter((x) => endsHome(x, spec.mode) === home);
    const text = pick([wanted(fresh), wanted(spec.cells), spec.cells].find((l) => l.length));
    used.push(text);
    return readCell(text);
  };
  const bars = (beats) => Math.ceil(beats / bar) * bar;

  const accompanied = spec.ostinato.length > 0 && (spec.steady || kind === 'berce');
  let at = accompanied ? bar : 0;
  if (kind === 'calme') {
    // Deux ou trois notes qui se posent, loin l'une de l'autre.
    const { notes: list } = choose(rnd() < 0.6);
    const kept = [list[0], ...(list.length > 3 && rnd() < 0.6 ? [list[Math.floor(list.length / 2)]] : []), list.at(-1)];
    for (const n of kept) {
      sing(lead, { notes: [{ ...n, at: 0, len: bar * 0.75, to: null }] }, at, { force: 0.85 });
      at += bar * (rnd() < 0.5 ? 1 : 1.5);
    }
  } else if (['echo', 'canon', 'marche', 'trois'].includes(kind)) {
    const times = (kind === 'echo' || kind === 'canon') && pulse <= 0.5 ? 2 : 1;
    for (let p = 0; p < times; p++) {
      const phrase = choose(p === times - 1);
      const len = bars(phrase.beats);
      const passes = kind === 'canon' ? 2 : 3;
      for (let k = 0; k < passes; k++) {
        const force = kind === 'echo' ? [1, 0.45, 0.2][k] : kind === 'canon' && k ? 0.75 : 1;
        sing(kind === 'canon' && k ? second : lead, phrase, at, { force, shift: kind === 'marche' ? k : 0 });
        at += kind === 'canon' && !k ? bar / 2 : len;
      }
      at += bar;
    }
  } else {
    const count = 2 + Math.floor(rnd() * 3);
    for (let p = 0, home = false; !home; p++) {
      home = p >= count - 1 || at * pulse > 22;
      const phrase = vary(choose(home), rnd, home);
      sing(kind === 'duo' && p % 2 ? second : lead, phrase, at, { force: kind === 'duo' && p % 2 ? 0.85 : 1 });
      at += bars(phrase.beats) + (home ? 0 : bar * (rnd() < 0.35 ? 1 : 0.5));
    }
  }
  const beats = bars(at) + (accompanied ? bar : 0);
  if (accompanied) {
    for (const o of spec.ostinato) {
      const list = o.hits
        ? { notes: [...o.hits].flatMap((ch, i) => (ch === '-' ? [] : [{ midi: ch === 'X' ? 45 : 60, at: i, len: 1 }])), beats: o.hits.length }
        : readCell(o.cell);
      for (let from = 0; from + list.beats <= beats + 0.01; from += list.beats) {
        // Il arrive et repart sur la pointe des pieds.
        const swell = Math.min(1, 0.4 + (0.6 * from) / bar, 0.35 + (0.65 * (beats - list.beats - from)) / bar);
        for (const n of list.notes) {
          notes.push({
            instrument: o.instrument, voice: false, to: null,
            midi: n.midi ?? degreeToMidi(spec.mode, spec.tonic, n.deg) + (o.octave ?? 0),
            at: (from + n.at) * pulse + rnd() * 0.02, dur: n.len * pulse, vel: o.vel * swell * (0.85 + rnd() * 0.25),
          });
        }
      }
    }
  }
  notes.sort((a, b) => a.at - b.at);
  return { kind, lead: lead[0], cells: used, notes, seconds: beats * pulse, rest: spec.rest[0] + rnd() * (spec.rest[1] - spec.rest[0]) };
}

// ---------- Fonds tenus ----------
/** Timbres : [forme, multiple de la note, force, désaccord en centièmes][], puis la coupure des aigus. */
const PADS = {
  cordes: { waves: [['sawtooth', 1, 0.3, -6], ['sawtooth', 1, 0.3, 5], ['sine', 1, 0.6, 0]], cut: 620 },
  verre: { waves: [['sine', 1, 0.8, -2], ['sine', 1, 0.5, 3], ['sine', 2, 0.22, 4], ['sine', 3, 0.07, -5]], cut: 1500 },
  anche: { waves: [['sawtooth', 1, 0.34, -4], ['square', 1, 0.2, 4]], cut: 520 },
  orgue: { waves: [['sine', 1, 0.8, 0], ['sine', 2, 0.32, 1], ['sine', 4, 0.09, -2]], cut: 1100 },
  voix: { waves: [['triangle', 1, 0.6, -7], ['triangle', 1, 0.6, 6], ['sine', 2, 0.12, 0]], cut: 800 },
  // Un souffle accordé : le vent chante la note.
  souffle: { wind: 9, waves: [['sine', 1, 0.16, 0]], cut: 1400 },
};
/** Volume d'un fond de force 1 : on le devine sous la mélodie. */
const PAD = 0.018;
export const PAD_KINDS = Object.keys(PADS);

function playPad(out, kind, midis, t0, length, vel, breath) {
  const c = getCtx();
  const { waves, cut, wind } = PADS[kind];
  const v = makeVoice('ambient', out);
  const env = gain(c, 0);
  const rise = Math.min(4, length * 0.35);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(vel * PAD, t0 + rise);
  env.gain.setValueAtTime(vel * PAD, t0 + length - rise);
  env.gain.linearRampToValueAtTime(0, t0 + length);
  const lp = filter(c, 'lowpass', cut, 0.4);
  // Le timbre s'ouvre puis se referme, comme une respiration.
  lp.frequency.setValueAtTime(cut * 0.6, t0);
  lp.frequency.linearRampToValueAtTime(cut, t0 + length * 0.5);
  lp.frequency.linearRampToValueAtTime(cut * 0.6, t0 + length);
  lp.connect(env).connect(v.vca);
  v.nodes.push(env, lp);
  midis.forEach((midi, i) => {
    const f = freqOfMidi(midi);
    const each = gain(c, (i ? 0.75 : 1) / Math.sqrt(midis.length));
    each.connect(lp);
    v.nodes.push(each);
    for (const [type, k, a, cents] of waves) {
      const o = osc(c, type, f * k);
      o.detune.value = cents + (i % 2 ? 1.5 : -1.5);
      const g = gain(c, a);
      o.connect(g).connect(each);
      v.sources.push(o);
      v.nodes.push(o, g);
    }
    if (wind) {
      const s = c.createBufferSource();
      s.buffer = breath();
      s.loop = true;
      const band = filter(c, 'bandpass', f * 2, 28);
      const g = gain(c, wind);
      s.connect(band).connect(g).connect(each);
      v.sources.push(s);
      v.nodes.push(s, band, g);
    }
  });
  startSources(v, t0, t0 + length + 0.1);
}

// ---------- Lecture ----------
const lastChapters = new Map(); // d'une étape à l'autre, on ne reprend pas les mêmes phrases

/**
 * Prépare la musique d'ambiance ; elle jouera dans `out` entre play(true) et play(false).
 * @param {() => AudioBuffer} breath  bruit doux, pour les fonds « souffle »
 * @returns {{play:(on:boolean) => void, stop:() => void, singing:() => number}} singing : secondes avant la fin de la phrase en cours
 */
export function startAmbientMusic(spec, out, breath) {
  const c = getCtx();
  const AHEAD = 1.6;
  const key = spec.leads.map(([name]) => name).join();
  let timer = 0;
  let on = false;
  let chapter = null;
  let start = 0;
  let next = 0;
  let chord = 0;
  const began = c.currentTime;
  let voiceEnd = 0;
  let session = null; // une sortie par écoute : la fermer fait taire d'un coup tout ce qui était déjà lancé

  function open(at) {
    chapter = composeChapter(spec, Math.random, lastChapters.get(key));
    lastChapters.set(key, chapter);
    start = at;
    next = 0;
    // Le fond tenu suit presque tous les chapitres ; parfois il se tait, et la voix est toute seule.
    if (!spec.pad || (chapter.kind === 'seul' && Math.random() < 0.4)) return;
    const total = chapter.seconds + 3;
    const parts = Math.max(1, Math.round(total / 13));
    const len = total / parts;
    for (let t = Math.max(at - 1.5, c.currentTime + 0.05), i = 0; i < parts; i++, t += len) {
      const degrees = spec.pad.chords[chord++ % spec.pad.chords.length];
      const midis = degrees.map((d) => degreeToMidi(spec.mode, spec.tonic, d) + (spec.pad.octave ?? -12));
      playPad(session, spec.pad.kind, midis, t, len + 4, spec.pad.vel ?? 1, breath);
    }
  }
  function tick() {
    if (!on) return;
    timer = setTimeout(tick, 500);
    if (c.state !== 'running' || document.hidden) return;
    const now = c.currentTime;
    if (!chapter) open(now + 2 + Math.random() * 2); // d'abord le lieu, puis la musique
    if (start < now - 3 && next < chapter.notes.length && start + chapter.notes[next].at < now - 1) { chapter = null; return; } // l'onglet dormait
    while (next < chapter.notes.length && start + chapter.notes[next].at < now + AHEAD) {
      const n = chapter.notes[next++];
      const delay = Math.max(0, start + n.at - now - 0.03);
      playInstrument(n.instrument, n.midi, { delay, dur: n.dur, vel: n.vel, quiet: true, kind: 'ambient', out: session, ...(n.to != null && { to: n.to }) });
      if (n.voice) voiceEnd = Math.max(voiceEnd, start + n.at + n.dur);
    }
    if (next >= chapter.notes.length && now > start + chapter.seconds - 1) {
      // Plus on reste au même endroit, plus les silences s'allongent.
      open(start + chapter.seconds + chapter.rest * (1 + Math.min(1, (now - began) / 180)));
    }
  }
  function close() {
    clearTimeout(timer);
    const old = session;
    session = null;
    if (!old) return;
    old.gain.setTargetAtTime(0, c.currentTime, 0.3);
    setTimeout(() => old.disconnect(), 2000);
  }
  return {
    play(wanted) {
      if (wanted === on) return;
      on = wanted;
      voiceEnd = 0;
      if (!on) return close();
      session = c.createGain();
      session.gain.value = spec.level;
      session.connect(out);
      chapter = null;
      tick();
    },
    stop() { on = false; close(); },
    singing: () => Math.max(0, voiceEnd - c.currentTime),
  };
}
