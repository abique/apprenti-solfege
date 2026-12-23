// Kit de l'aventure « La fête des petits riens » (voir ../kit.js) : instruments de plusieurs pays d'Afrique, gammes, bruits de
// décor, chapeau de berger peul, et trois défis inédits :
//   afriqueDjembe  : un djembé, trois sons (basse, ton, claqué) ; à chaque manche, un autre instrument s'ajoute ;
//   afriqueTrois   : trois contre deux : tenir sa ligne pendant que l'autre tambour en joue une différente ;
//   afriqueEmboite : faire glisser une partie de mbira jusqu'à ce qu'elle remplisse exactement les trous de l'autre.
import { registerKit } from '../kit.js';
import { filter, gain, glide, noise, osc, playInstrument, plucked, voice } from '../../instruments.js';
import { bed, between, calls } from '../../ambience.js';
import { freqOfMidi } from '../../music.js';
import { keyHint, makeLoop, rhythmGame, rhythmKeys, tapPad } from '../../rhythmLoop.js';
import { h, fr, animate } from '../../ui.js';

// ---------- Outils ----------
/** Des sons purs qui s'éteignent chacun à sa vitesse : [fréquence, force, durée]. C'est ce que fait une lame ou une cloche. */
function ring(c, t0, out, add, partials) {
  for (const [hz, level, seconds] of partials) {
    if (hz > 15000) continue;
    const o = osc(c, 'sine', hz);
    const g = gain(c, 0);
    g.gain.setValueAtTime(level, t0);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + seconds);
    o.connect(g).connect(out);
    add.source(o);
    add.node(g);
  }
}
/** Un petit choc de bruit : le doigt, la baguette ou le maillet qui touche. */
function tick(c, t0, out, add, { type = 'bandpass', hz, Q = 1, level, seconds }) {
  const s = noise(c);
  const f = filter(c, type, hz, Q);
  const g = gain(c, 0);
  g.gain.setValueAtTime(level, t0);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + seconds);
  s.connect(f).connect(g).connect(out);
  add.source(s);
  add.node(f, g);
}

// ---------- Kora ----------
/** Kora : 21 cordes sur une grosse demi-calebasse. Attaque de harpe, corps rond de luth. */
const kora = plucked('kora', { level: 0.5, ring: 1.3, max: 2.7, body: (f) => ['peaking', Math.min(900, Math.max(260, f * 1.6)), 0.8] });
/** Guitare électrique au son clair, pour les musiques d'aujourd'hui. */
const afriqueGuitare = plucked('afriqueGuitare', { level: 0.4, ring: 0.25, max: 1.2, body: () => ['peaking', 1700, 0.9] });

// ---------- Lames et languettes ----------
/** Balafon : une lame de bois, et sous elle une calebasse dont la petite membrane grésille (un « mirliton »). */
function balafon(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const long = Math.min(0.75, Math.max(0.3, 150 / f + 0.12));
  return voice(opts, long + 0.1, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.62, t0);
    ring(c, t0, env, add, [[f, 0.85, long], [f * 2.76, 0.16, long * 0.3], [f * 5.4, 0.08, 0.07]]);
    const buzz = osc(c, 'sawtooth', f);
    const band = filter(c, 'bandpass', Math.min(4200, Math.max(1100, f * 4)), 0.9);
    const g = gain(c, 0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.42, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + long * 0.75);
    buzz.connect(band).connect(g).connect(env);
    add.source(buzz);
    add.node(band, g);
    tick(c, t0, env, add, { hz: 1500, level: 0.5, seconds: 0.018 });
  });
}

/** Mbira : une languette de métal pincée par le pouce ; des coquillages ou des capsules grésillent avec elle. */
function mbira(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const long = Math.min(1.7, 0.7 + 160 / f);
  return voice(opts, long + 0.1, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.52, t0 + 0.004);
    ring(c, t0, env, add, [[f, 0.9, long], [f * 2, 0.14, long * 0.6], [f * 5.42, 0.1, 0.16], [f * 8.1, 0.05, 0.07]]);
    // Le grésillement suit la note : il est d'autant plus fort qu'elle vibre.
    const shake = noise(c);
    const band = filter(c, 'bandpass', 3300, 0.8);
    const g = gain(c, 0);
    const beat = osc(c, 'square', f);
    const depth = gain(c, 0);
    depth.gain.setValueAtTime(0.085, t0);
    depth.gain.exponentialRampToValueAtTime(0.0006, t0 + long * 0.55);
    beat.connect(depth).connect(g.gain);
    shake.connect(band).connect(g).connect(env);
    add.source(shake, beat);
    add.node(band, g, depth);
    tick(c, t0, env, add, { hz: 1100, level: 0.28, seconds: 0.014 });
  });
}

// ---------- Tambours ----------
/** Les trois sons du djembé, et leur numéro. */
export const DJEMBE = { basse: 43, ton: 55, claque: 67 };
/** Djembé. Sous 50 : la basse, la paume au centre ; de 50 à 63 : le ton, rond et chantant ; au-dessus : le claqué, sec et brillant. */
function djembe(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const sound = midi < 50 ? 'basse' : midi < 64 ? 'ton' : 'claque';
  return voice(opts, { basse: 0.6, ton: 0.42, claque: 0.34 }[sound], (c, t0, env, add) => {
    env.gain.setValueAtTime(vel, t0);
    if (sound === 'basse') {
      const o = osc(c, 'sine', 72);
      o.frequency.setValueAtTime(112, t0);
      o.frequency.exponentialRampToValueAtTime(72, t0 + 0.05);
      const g = gain(c, 0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.82, t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.52);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
      ring(c, t0, env, add, [[146, 0.3, 0.26], [219, 0.13, 0.15]]); // ces deux-là s'entendent même sur une petite tablette
      tick(c, t0, env, add, { type: 'lowpass', hz: 420, level: 0.7, seconds: 0.035 });
    } else if (sound === 'ton') {
      ring(c, t0, env, add, [[336, 0.52, 0.34], [512, 0.2, 0.2], [694, 0.09, 0.12]]);
      tick(c, t0, env, add, { hz: 1100, level: 0.5, seconds: 0.02 });
    } else {
      ring(c, t0, env, add, [[742, 0.25, 0.22], [1130, 0.22, 0.2], [1610, 0.17, 0.15], [2240, 0.1, 0.1]]);
      tick(c, t0, env, add, { hz: 2900, Q: 0.6, level: 1.1, seconds: 0.075 });
    }
  });
}
/** Dununs : les tambours graves, joués à la baguette, qui accompagnent le djembé. Sous 50, le grand ; au-dessus, le petit. */
function afriqueDoum(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const low = midi < 50;
  const f = low ? 98 : 152;
  return voice(opts, 0.5, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (low ? 0.86 : 0.72), t0);
    const o = osc(c, 'sine', f);
    o.frequency.setValueAtTime(f * 1.35, t0);
    o.frequency.exponentialRampToValueAtTime(f, t0 + 0.03);
    const g = gain(c, 0.9);
    g.gain.setValueAtTime(0.9, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + (low ? 0.42 : 0.28));
    o.connect(g).connect(env);
    add.source(o);
    add.node(g);
    ring(c, t0, env, add, [[f * 1.59, 0.3, 0.2], [f * 2.4, 0.13, 0.1]]);
    tick(c, t0, env, add, { hz: 1500, level: 0.32, seconds: 0.012 });
  });
}
/** Les deux tambours du « trois contre deux », joués à la baguette. Sous 50, la voix grave ; au-dessus, la petite voix claire. */
function afriqueTambours(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const low = midi < 50;
  const f = low ? 172 : 415;
  return voice(opts, 0.4, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (low ? 0.95 : 0.8), t0);
    ring(c, t0, env, add, low ? [[f, 0.72, 0.36], [f * 1.59, 0.26, 0.18], [f * 2.3, 0.1, 0.09]] : [[f, 0.56, 0.18], [f * 1.59, 0.26, 0.1], [f * 2.9, 0.1, 0.05]]);
    tick(c, t0, env, add, { hz: low ? 900 : 2300, level: low ? 0.5 : 0.7, seconds: 0.016 });
  });
}
/** Dùndún, le tambour qui parle : on serre ses cordes sous le bras, et la note monte (option `to` : elle glisse en route). */
function dundun(midi, { vel = 0.75, dur, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  return voice(opts, 0.85, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.78, t0);
    [[1, 0.75, 0.75], [2, 0.26, 0.4], [3, 0.09, 0.2], [4.1, 0.05, 0.08]].forEach(([k, level, seconds]) => {
      const o = osc(c, 'sine', f * k);
      if (to != null) { // les harmoniques suivent la note
        o.frequency.setValueAtTime(f * k, t0 + 0.05);
        o.frequency.exponentialRampToValueAtTime(freqOfMidi(to) * k, t0 + 0.24);
      }
      const g = gain(c, level);
      g.gain.setValueAtTime(level, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + seconds);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    tick(c, t0, env, add, { hz: 1250, level: 0.55, seconds: 0.016 });
  });
}

// ---------- Cloche, hochet ----------
/** Gankogui : deux cloches de fer forgé soudées ensemble, une grave (sous 50) et une aiguë, frappées avec une baguette. */
function gankogui(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const f = midi < 50 ? 548 : 812;
  return voice(opts, 0.55, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.6, t0);
    ring(c, t0, env, add, [[f, 0.5, 0.42], [f * 1.51, 0.24, 0.26], [f * 2.27, 0.22, 0.3], [f * 3.43, 0.12, 0.16], [f * 4.62, 0.07, 0.1]]);
    tick(c, t0, env, add, { hz: 3400, level: 0.45, seconds: 0.012 });
  });
}
/** Hosho : des hochets de calebasse pleins de graines. Accent (sous 50) : les graines tombent d'un coup ; sinon, elles roulent. */
function hosho(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const strong = midi < 50;
  return voice(opts, 0.2, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (strong ? 1.5 : 0.95), t0);
    const seeds = noise(c);
    const band = filter(c, 'bandpass', strong ? 4300 : 5600, 0.9);
    const g = gain(c, 0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.28, t0 + 0.018);
    g.gain.linearRampToValueAtTime(strong ? 0.8 : 0.4, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + (strong ? 0.13 : 0.08));
    seeds.connect(band).connect(g).connect(env);
    add.source(seeds);
    add.node(band, g);
  });
}

// ---------- Voix ----------
/** Une voix douce qui chante « o » dans le grave et « é » dans l'aigu : en passant de l'un à l'autre, elle fait un yodel. */
function afriqueVoix(midi, { dur = 0.7, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.16, dur);
  const head = midi >= 67;
  const mouth = head ? [[430, 4, 1], [1950, 9, 0.34], [2800, 10, 0.2]] : [[480, 4, 1], [860, 6, 0.75], [2500, 10, 0.14]];
  return voice(opts, dur + 0.25, (c, t0, env, add) => {
    const amp = vel * (head ? 0.42 : 0.55); // la voix de tête porte plus : on la retient
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + Math.min(0.045, dur * 0.3));
    env.gain.setTargetAtTime(amp * 0.8, t0 + 0.06, 0.18);
    env.gain.setTargetAtTime(0, t0 + dur, 0.045);
    const vib = osc(c, 'sine', 5.2);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.22);
    vibAmt.gain.linearRampToValueAtTime(f * 0.005, t0 + 0.6);
    vib.connect(vibAmt);
    const soft = filter(c, 'lowpass', 3000, 0.4);
    const throat = osc(c, 'sawtooth', f);
    const hum = osc(c, 'sine', f);
    for (const o of [throat, hum]) {
      if (to != null) glide(o.frequency, midi, to, t0, dur);
      vibAmt.connect(o.frequency);
    }
    const hg = gain(c, head ? 0.42 : 0.3);
    hum.connect(hg).connect(env);
    throat.connect(soft);
    for (const [hz, Q, level] of mouth) {
      const band = filter(c, 'bandpass', Math.max(hz, f * (hz < 600 ? 1 : 0)), Q * 0.4);
      const g = gain(c, level * 0.7);
      soft.connect(band).connect(g).connect(env);
      add.node(band, g);
    }
    add.source(throat, hum, vib);
    add.node(vibAmt, soft, hg);
  });
}

// ---------- Défi « afriqueDjembe » : un tambour, trois sons ----------
// Une main ouverte, sans couleur de peau : la paume entière pour la basse, les doigts serrés pour le ton, écartés pour le claqué.
const HANDS = {
  basse: ['M-9 3V-10M-3 2V-15M3 2V-15M9 3V-10', 'M-13 5Q0 -2 13 5L12 17Q0 25 -12 17Z', 'M12 10L19 1'],
  ton: ['M-6.6 3V-10M-2.2 2V-15M2.2 2V-15M6.6 3V-10', 'M-10 3H10L10.5 16Q0 24 -10.5 16Z', 'M10 14L14.5 5'],
  claque: ['M-7 4L-17 -8M-2.6 2L-6.5 -16M2.6 2L6.5 -16M7 4L17 -8', 'M-11 5Q0 -2 11 5L11 17Q0 25 -11 17Z', 'M11 12L21 6'],
};
const handArt = (sound) => {
  const [fingers, palm, thumb] = HANDS[sound];
  const layer = (color, wide) => `<path d="${fingers}${thumb}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round"/>`;
  const between = sound === 'ton' ? '<path d="M-4.4 3V-8M0 3V-12M4.4 3V-8" stroke="#5a3520" stroke-width="1.5" stroke-linecap="round"/>' : ''; // doigts serrés : un simple trait entre eux
  return `<svg viewBox="-24 -22 48 48" aria-hidden="true"><path d="${palm}" stroke="#5a3520" stroke-width="4.4" stroke-linejoin="round" fill="#fffaf0"/>${layer('#5a3520', 9)}<path d="${palm}" fill="#fffaf0"/>${layer('#fffaf0', 5.2)}${between}</svg>`;
};
/** Le signe de chaque son : un gros rond, un anneau, une étoile. */
const SIGNS = {
  basse: '<circle cx="12" cy="12" r="10.5" fill="#a4552b"/>',
  ton: '<circle cx="12" cy="12" r="7.6" fill="#fff" stroke="#e09a1c" stroke-width="5"/>',
  claque: '<path d="M12 .8L15.2 8L23 8.8L17.1 14L18.9 21.8L12 17.7L5.1 21.8L6.9 14L1 8.8L8.8 8Z" fill="#dc4a3d"/>',
};
export const signArt = (sound) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGNS[sound]}</svg>`;
export const DJEMBE_SOUNDS = { basse: { label: 'Basse', kbd: 'espace', sign: 'b' }, ton: { label: 'Ton', kbd: 'F', sign: 't' }, claque: { label: 'Claqué', kbd: 'J', sign: 'c' } };
const LANES = ['claque', 'ton', 'basse'];
/** 'b--t-c' → un pas par signe. */
export const djembeSteps = (text) => [...text].map((ch) => { const kind = LANES.find((k) => DJEMBE_SOUNDS[k].sign === ch); return kind ? { kind } : null; });
/** La même chose, pour une partition. */
export const djembeNotes = (text) => Object.assign([...text].flatMap((ch, at) => { const kind = LANES.find((k) => DJEMBE_SOUNDS[k].sign === ch); return kind ? [{ midi: DJEMBE[kind], at, len: 1 }] : []; }), { beats: text.length });

/**
 * spec.rounds[level] : [{ name, hits: 'b--t-c--', pulse, group, band: [{ instrument, notes, vel }] }]
 *   band : ce que jouent les amis pendant que la mesure tourne ; ils sont plus nombreux à chaque manche.
 */
function afriqueDjembe(api, spec, level) {
  const rounds = spec.rounds[level];
  let round = 0;
  let cells = [];
  let keyAt = -1000;

  const zones = Object.fromEntries(['ton', 'claque', 'basse'].map((sound) => {
    const { label, kbd } = DJEMBE_SOUNDS[sound];
    const b = h('button', { class: `afrique-zone ${sound}`, type: 'button', 'aria-label': `${label} (touche ${kbd})` },
      h('span', { class: 'afrique-signe', html: signArt(sound) }), h('span', { class: 'afrique-main', html: handArt(sound) }), h('strong', {}, label), h('span', { class: 'kbd', 'aria-hidden': 'true' }, kbd));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!e.button) strike(sound); });
    b.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - keyAt > 600) strike(sound); });
    return [sound, b];
  }));
  const skin = h('div', { class: 'afrique-peau', role: 'group', 'aria-label': 'La peau du djembé' }, Object.values(zones));

  const game = rhythmGame({
    later: api.later, kinds: LANES, hint: spec.hint, ready: (on) => skin.classList.toggle('pret', on),
    listenText: ({ name }) => `Écoute : « ${name} »`,
    cells({ steps }) {
      const { group } = rounds[round];
      cells = steps.map((s, i) => h('span', { class: `afrique-frappe${s ? ` on ${s.kind}` : ''}${i % group === 0 ? ' debut' : ''}`, ...(s && { 'data-son': s.kind, html: signArt(s.kind) }) }));
      return cells;
    },
    guide(i, lap, delay) {
      if (i % rounds[round].group === 0) playInstrument('afriqueDoum', i ? 60 : 45, { delay, vel: lap.mode === 'example' ? 0.3 : 0.5 });
      if (lap.mode === 'count') return;
      for (const { instrument, notes, vel } of rounds[round].band || []) {
        for (const n of notes) if (n.at === i) playInstrument(instrument, n.midi, { delay, dur: n.len * lap.pulse * 0.95, vel: vel * (lap.help ? 0.5 : 1) });
      }
    },
    model: ({ kind }, delay, vel) => playInstrument('djembe', DJEMBE[kind], { delay, vel }),
    onTick(i, lap) { // l'exemple montre où la main se pose
      const kind = djembeSteps(rounds[round].hits)[i]?.kind;
      if (kind && (lap.mode === 'example' || lap.help)) animate(zones[kind], 'montre');
    },
    advise(r, lap) {
      if (!r.swapped.length) return null;
      const kind = lap.taps[r.swapped[0]].kind;
      return kind === 'basse' ? 'Le rythme est bon ! Mais là, c’était au bord de la peau, pas au centre.' : 'Le rythme est bon ! Regarde le signe : rond plein au centre, anneau à gauche, étoile à droite.';
    },
    onTrouble: api.bad,
    onWin(errors) {
      round++;
      api.progress(round, rounds.length);
      api.good(undefined, errors);
      api.later(() => (round >= rounds.length ? api.done() : next()), 1600);
    },
  });
  const next = () => { const { name, hits, pulse } = rounds[round]; game.start({ name, pulse, steps: djembeSteps(hits) }); };

  function strike(sound) {
    animate(zones[sound], 'tape');
    playInstrument('djembe', DJEMBE[sound], { quiet: true, kind: 'sfx', vel: 0.9 });
    const got = game.hit(sound);
    if (got?.good) animate(cells[got.step], 'juste');
  }
  const press = (sound) => (e) => { if (e.repeat) return; keyAt = performance.now(); strike(sound); };
  rhythmKeys(api.key, press('ton'), press('claque'));
  api.key(' ', press('basse')); // la barre d'espace est au milieu, comme la basse

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, game.status, game.lights, h('div', { class: 'rythme' }, game.grid, game.line.el), game.word, skin,
      keyHint('Au clavier : F = ton, barre d’espace = basse, J = claqué')),
    h('div', { class: 'ex-tools' }, game.button));
  api.onCleanup(game.stop);
  api.progress(0, rounds.length);
  next();
}

// ---------- Défi « afriqueTrois » : trois contre deux ----------
export const CYCLE = 12;
/** La cloche des Éwé, en douze pas : 2 + 2 + 1 + 2 + 2 + 2 + 1. */
export const CLOCHE = [0, 2, 4, 5, 7, 9, 11];
/** Les trois lignes. « deux » : deux grandes briques par moitié de tour ; « trois » : trois petites, dans le même temps. */
export const LINES = {
  cloche: { at: CLOCHE, label: 'Cloche', sign: '🔔' },
  trois: { at: [0, 2, 4, 6, 8, 10], label: 'Trois', sign: '3' },
  deux: { at: [0, 3, 6, 9], label: 'Deux', sign: '2' },
};
const HALF = CYCLE / 2;
/** Ce que joue l'enfant : une ligne ; « tour » : deux, puis trois ; « mains » : les deux à la fois, une main chacune. */
export function troisSteps(mine) {
  const steps = Array(CYCLE).fill(null);
  if (mine === 'tour') {
    LINES.deux.at.filter((i) => i < HALF).forEach((i) => { steps[i] = { kind: 'deux' }; });
    LINES.trois.at.filter((i) => i >= HALF).forEach((i) => { steps[i] = { kind: 'trois' }; });
  } else if (mine === 'mains') {
    LINES.trois.at.forEach((i) => { steps[i] = { kind: 'trois' }; });
    LINES.deux.at.forEach((i) => { steps[i] = { kind: 'deux' }; }); // ensemble au début de chaque moitié : voir strike()
  } else LINES[mine].at.forEach((i) => { steps[i] = { kind: mine }; });
  return steps;
}
/** Qui joue ce pas de cette ligne : l'enfant, ou l'autre tambour. */
const mineAt = (mine, line, i) => (mine === 'mains' ? line !== 'cloche' : mine === 'tour' ? line === (i < HALF ? 'deux' : 'trois') : line === mine);
const strikeLine = (line, i, options) => (line === 'cloche' ? playInstrument('gankogui', i ? 60 : 45, options) : playInstrument('afriqueTambours', line === 'deux' ? 45 : 60, options));
const DRUM_SKIN = { deux: '#f0a35e', trois: '#5fc3c6' };
const drumArt = (line) => (line === 'cloche' ? `<svg viewBox="-34 -46 68 62" aria-hidden="true">${bellArt}</svg>`
  : `<svg viewBox="-32 -34 64 64" aria-hidden="true"><path d="M-21 -16L-15 22Q0 29 15 22L21 -16Z" fill="${DRUM_SKIN[line]}" stroke="#5a3520" stroke-width="2.6" stroke-linejoin="round"/><path d="M-18 4Q0 13 18 4M-20 -6Q0 3 20 -6" fill="none" stroke="#5a3520" stroke-width="2" opacity=".6"/><ellipse cx="0" cy="-17" rx="22" ry="8.5" fill="#fff6e2" stroke="#5a3520" stroke-width="2.6"/></svg>`);
/** Gankogui, vu de face : une grande et une petite cloche de fer, sur le même manche. */
export const bellArt = '<g stroke-linejoin="round" stroke-linecap="round" stroke="#4d3b45" stroke-width="2.4"><path d="M-5 -36Q0 -44 5 -36L5 -22H-5Z" fill="#6f5f6b"/><path d="M-5 -26Q-15 -10 -25 8Q-12 18 1 11Q4 -8 4 -26Z" fill="#8f7f8a"/><ellipse cx="-12" cy="10" rx="13.2" ry="5" transform="rotate(6 -12 10)" fill="#3b2d36"/><path d="M-1 -26Q18 -18 29 -6Q22 7 9 5Q4 -10 -3 -24Z" fill="#ad9ca5"/><ellipse cx="19" cy="0" rx="11.4" ry="4.4" transform="rotate(-28 19 0)" fill="#3b2d36"/></g><path d="M-13 -5Q-11 -12 -7 -18M12 -11Q9 -15 5 -18" fill="none" stroke="#ece2e7" stroke-width="2.6" stroke-linecap="round"/>';

/**
 * spec.rounds[level] : [{ name, mine, pulse, cloche?, graines?, need? }]
 *   mine : 'deux', 'trois', 'cloche', 'tour' (deux, puis trois) ou 'mains' (une main par ligne) ;
 *   cloche : la cloche joue aussi ; graines : le hochet la rejoint.
 */
function afriqueTrois(api, spec, level) {
  const rounds = spec.rounds[level];
  const kinds = [];
  let round = 0;
  let bricks = [];
  let beat = { i: 0, at: 0, pulse: 1, playing: false };
  const cur = () => rounds[round];
  const active = () => ({ tour: ['deux', 'trois'], mains: ['deux', 'trois'] }[cur().mine] || [cur().mine]);

  const pads = Object.fromEntries(Object.entries(LINES).map(([line, { label }]) => [line, tapPad({
    icon: drumArt(line), label, cls: `afrique-tambour ${line}`, kbd: { deux: 'F', trois: 'J' }[line], onHit: () => strike(line),
  })]));
  const hands = h('div', { class: 'afrique-mains' });
  const board = h('div', { class: 'afrique-briques' });
  const help = keyHint();

  /** Où on en est dans le tour, en pas (approximatif : pour savoir si on est au début d'une moitié). */
  const place = () => beat.i + (performance.now() - beat.at) / 1000 / beat.pulse;
  const nearHalf = () => { const x = (place() + HALF * 1.5) % HALF; return Math.abs(x - HALF / 2) < 0.95; };

  function strike(line) {
    const x = place();
    const opening = line === 'cloche' && (x < 0.9 || x > CYCLE - 0.6);
    strikeLine(line, opening ? 0 : 1, { quiet: true, kind: 'sfx', vel: 0.85 });
    // Les deux mains tombent ensemble au début de chaque moitié : la main gauche est jugée, la droite la rejoint.
    if (cur()?.mine === 'mains' && line === 'trois' && beat.playing && nearHalf()) {
      game.line.mark(Math.round(x / HALF) % 2 ? HALF : 0, 'juste', 'trois');
      flash('trois', Math.round(x / HALF) % 2 ? HALF : 0);
      return;
    }
    const got = game.hit(line);
    if (got?.good) flash(line, got.step);
  }
  const flash = (line, step) => { const b = bricks.find((el) => el.dataset.ligne === line && Number(el.dataset.from) === step); if (b) animate(b, 'juste'); };

  /** Trois lignes l'une sous l'autre : des briques larges ou étroites, qui commencent et finissent ensemble. */
  function draw({ steps }) {
    const { mine, cloche } = cur();
    const ruler = steps.map((s, i) => h('i', { class: `afrique-temps${s ? ' on' : ''}${i % HALF === 0 ? ' debut' : ''}`, ...(s && { 'data-son': s.kind }), ...(mine === 'mains' && i % HALF === 0 && { 'data-deux': 'oui' }) }));
    const rows = Object.entries(LINES).filter(([line]) => line !== 'cloche' || cloche || mine === 'cloche').map(([line, { at, sign }]) => {
      const row = at.map((from, k) => {
        const to = at[k + 1] ?? CYCLE;
        const b = h('span', { class: `afrique-brique ${line}${mineAt(mine, line, from) ? ' toi' : ''}`, 'data-ligne': line, 'data-from': from, 'data-to': to, style: `grid-column:${from + 1} / ${to + 1}` });
        return b;
      });
      return h('div', { class: `afrique-rang ${line}${row.some((b) => b.classList.contains('toi')) ? ' toi' : ''}` }, h('b', {}, sign), h('div', {}, row));
    });
    board.replaceChildren(h('div', { class: 'afrique-rang regle' }, h('b', {}, ''), h('div', {}, ruler)), ...rows, h('div', { class: 'afrique-rang' }, h('b', {}, ''), game.line.el));
    bricks = rows.flatMap((r) => [...r.lastChild.children]);
    return [...ruler, ...bricks];
  }

  const game = rhythmGame({
    later: api.later, kinds, hint: spec.hint, ready: (on) => { beat.playing = on; Object.values(pads).forEach((p) => p.ready(on)); },
    cells: draw, place() {},
    listenText: () => cur().listen || `Écoute : ${cur().name}`,
    playText: 'À toi ! Suis tes briques, les plus colorées.',
    guide(i, lap, delay) {
      const { mine, cloche, graines } = cur();
      const quiet = lap.help ? 0.45 : 1; // en cas de besoin, l'autre tambour joue plus doucement
      for (const [line, { at }] of Object.entries(LINES)) {
        if (!at.includes(i) || mineAt(mine, line, i) || (line === 'cloche' && !cloche)) continue;
        strikeLine(line, i, { delay, vel: (line === 'cloche' ? 0.34 : 0.42) * quiet });
      }
      if (graines) playInstrument('hosho', CLOCHE.includes(i) ? 45 : 60, { delay, vel: 0.2 * quiet });
      // Un pied discret au début de chaque moitié, pour ne pas se perdre.
      if (i % HALF === 0) playInstrument('afriqueDoum', 45, { delay, vel: 0.3 });
      if (mine === 'mains' && i % HALF === 0 && lap.mode === 'example') strikeLine('trois', i, { delay, vel: 0.6 });
    },
    model: ({ kind }, delay, vel, lap) => strikeLine(kind, 1, { delay, vel: lap?.help ? vel * 1.3 : vel }),
    onTick(i, lap) {
      beat = { i, at: performance.now(), pulse: lap.pulse, playing: lap.mode === 'play' };
      if (lap.mode !== 'example' && !lap.help) return;
      for (const line of active()) if (LINES[line].at.includes(i) && mineAt(cur().mine, line, i)) animate(pads[line].el, 'hit');
    },
    advise(r, lap) {
      const { mine } = cur();
      if (mine === 'deux' && r.extra.length > 1) return 'Tu as suivi l’autre tambour ! Regarde seulement tes grandes briques : une… deux… une… deux…';
      if (mine === 'trois' && r.missed.length > 1 && lap.taps.length < 5) return 'Tu as glissé sur le deux ! Tes briques sont plus petites : un, deux, trois, un, deux, trois.';
      if (mine === 'tour' && r.swapped.length) return 'Change de main au milieu du tour : deux grandes briques à gauche, puis trois petites à droite.';
      return null;
    },
    onTrouble: api.bad,
    onWin(errors) {
      round++;
      beat.playing = false;
      api.progress(round, rounds.length);
      api.good(undefined, errors);
      api.later(() => (round >= rounds.length ? api.done() : next()), 1700);
    },
  });
  function next() {
    const { name, mine, pulse, need } = cur();
    const used = active();
    kinds.splice(0, kinds.length, ...Object.keys(LINES).filter((l) => used.includes(l)));
    hands.classList.toggle('seul', used.length === 1);
    hands.replaceChildren(...used.map((l) => pads[l].el));
    help.textContent = used.length > 1 ? 'Au clavier : main gauche (F) = deux, main droite (J) = trois' : 'Au clavier : la barre d’espace, ou n’importe quelle lettre';
    game.start({ name, pulse, steps: troisSteps(mine), need, examples: 2 });
    if (mine === 'mains') { // les deux mains ensemble au début de chaque moitié : un repère de plus sur la ligne
      const goals = game.line.el.querySelector('.coups-buts');
      for (const i of [0, HALF]) goals.append(h('i', { class: 'afrique-ensemble', style: `left:${((i + 0.5) / CYCLE) * 100}%;top:25%` }));
    }
  }
  const press = (k) => (e) => { const line = active()[k] || active()[0]; pads[line].key(e); };
  rhythmKeys(api.key, press(0), press(1));

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, game.status, game.lights, board, game.word, hands, help),
    h('div', { class: 'ex-tools' }, game.button));
  api.onCleanup(game.stop);
  api.progress(0, rounds.length);
  next();
}

// ---------- Défi « afriqueEmboite » : deux parties de mbira qui se remplissent ----------
/** 'G3 - B4 …' → douze cases : un numéro de note, ou null. */
export const shifted = (cells, offset) => cells.map((_, i) => cells[(i - offset + cells.length * 2) % cells.length]);
/** Les cases vides, et celles où les deux parties se cognent. */
export function fitOf(a, b) {
  return { trous: a.flatMap((m, i) => (m == null && b[i] == null ? [i] : [])), bosses: a.flatMap((m, i) => (m != null && b[i] != null ? [i] : [])) };
}

/**
 * spec.rounds[level] : [{ a, b, from, pulse, hide? }]
 *   a, b : les deux parties, à leur bonne place (douze cases) ; from : de combien la seconde est décalée au départ ;
 *   hide : on ne voit plus les cases, il faut écouter.   spec.high : à partir de quelle note on est dans la mélodie cachée.
 */
function afriqueEmboite(api, spec, level) {
  const rounds = spec.rounds[level];
  let round = 0;
  let offset = 0;
  let misses = 0;
  let phase = 'ecoute'; // écoute, cherche, gagne
  let b = [];
  const cur = () => rounds[round];

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const word = h('p', { class: 'coups-mot', 'aria-live': 'polite' });
  const row = (cls) => h('div', { class: `afrique-bande ${cls}`, 'aria-hidden': 'true' }, Array.from({ length: CYCLE }, () => h('i')));
  const top = row('une');
  const mix = row('zebre');
  const low = row('deux');
  const strip = h('div', { class: 'afrique-glisse', title: 'Fais glisser' }, low, h('span', { class: 'afrique-poignee', 'aria-hidden': 'true' }, '⟷'));
  const arrow = (d, text, label) => h('button', { class: 'btn big ghost afrique-fleche', type: 'button', 'aria-label': label, onclick: () => move(d) }, text);
  const left = arrow(-1, '◀', 'Glisser d’une case vers la gauche');
  const right = arrow(1, '▶', 'Glisser d’une case vers la droite');
  const check = h('button', { class: 'btn big good', type: 'button', onclick: () => verify() }, 'Ça s’emboîte !');
  const stage = h('div', { class: 'afrique-emboite' }, h('small', {}, 'La première partie'), top, mix, strip, h('small', {}, 'La deuxième partie, à faire glisser'));

  const loop = makeLoop({
    plan: () => ({ steps: CYCLE, pulse: cur().pulse }),
    sound(i, lap, delay) {
      const { a } = cur();
      const won = phase === 'gagne';
      const first = phase !== 'ecoute' || lap.n === 0 || lap.n > 1;
      const second = phase !== 'ecoute' || lap.n > 0;
      for (const m of [first && a[i], second && b[i]]) {
        if (m == null || m === false) continue;
        const high = m >= spec.high;
        playInstrument('mbira', m, { delay, vel: won ? (high ? 0.85 : 0.3) : 0.62 });
        if (won && high) playInstrument('afriqueVoix', m, { delay, dur: lap.pulse * 0.9, vel: 0.26 });
      }
      if (i % 3 === 0) playInstrument('hosho', i ? 60 : 45, { delay, vel: 0.16 });
    },
    tick(i, lap) {
      for (const r of [top, mix, low]) [...r.children].forEach((c, k) => c.classList.toggle('now', k === i));
      if (phase !== 'ecoute' || i) return;
      status.textContent = fr(['Écoute la première partie…', 'Voici la deuxième partie…', cur().hide ? 'Écoute bien : il y a des trous, et ça se cogne ! Fais glisser la deuxième partie.' : 'Ensemble, ça se cogne ! Fais glisser la bande du bas.'][Math.min(2, lap.n)]);
      if (lap.n > 1) phase = 'cherche';
    },
    gap() { status.textContent = fr('Pause ! Touche une flèche pour repartir.'); },
  });

  function draw() {
    const { a, hide } = cur();
    b = shifted(cur().b, offset);
    const { trous, bosses } = fitOf(a, b);
    const secret = hide && phase !== 'gagne' && misses < 2;
    stage.classList.toggle('cache', !!secret);
    stage.classList.toggle('gagne', phase === 'gagne');
    [...top.children].forEach((c, i) => { c.className = a[i] == null ? '' : 'plein'; });
    [...low.children].forEach((c, i) => { c.className = b[i] == null ? '' : 'plein'; });
    [...mix.children].forEach((c, i) => {
      const star = phase === 'gagne' && (a[i] ?? b[i]) >= spec.high;
      c.className = bosses.includes(i) ? 'bosse' : trous.includes(i) ? 'trou' : `${a[i] != null ? 'noir' : 'blanc'}${star ? ' melodie' : ''}`;
    });
    stage.dataset.decalage = offset;
    if (phase === 'gagne') return;
    word.textContent = secret ? '' : fr(!trous.length ? 'Plus un trou, plus une bosse…' : `${trous.length} trou${trous.length > 1 ? 's' : ''}, ${bosses.length} bosse${bosses.length > 1 ? 's' : ''}`);
  }
  function move(d) {
    if (phase === 'gagne') return;
    if (!loop.running) loop.start();
    if (phase === 'ecoute') { phase = 'cherche'; status.textContent = fr('Cherche la place où tout s’emboîte.'); }
    offset = (offset + d + CYCLE) % CYCLE;
    draw();
    animate(strip, 'glisse');
  }
  function verify() {
    if (phase === 'gagne') return;
    if (!loop.running) loop.start();
    const { trous } = fitOf(cur().a, b);
    if (trous.length) {
      misses++;
      const way = offset <= CYCLE / 2 ? [offset, 'gauche'] : [CYCLE - offset, 'droite'];
      if (phase === 'ecoute') phase = 'cherche';
      draw();
      api.bad(misses > 1 ? `Encore ${way[0]} case${way[0] > 1 ? 's' : ''} vers la ${way[1]}, et tout s’emboîte !` : spec.hint);
      return;
    }
    phase = 'gagne';
    draw();
    status.textContent = fr('Tu entends la mélodie tout en haut ? Personne ne la joue !');
    word.textContent = fr('Une note chez l’un, une note chez l’autre… et elle chante toute seule.');
    animate(stage, 'pop');
    api.progress(round + 1, rounds.length);
    api.good(undefined, misses);
    // Deux tours et demi pour écouter la mélodie cachée.
    api.later(() => {
      loop.stop();
      round++;
      if (round >= rounds.length) api.done(); else begin();
    }, CYCLE * cur().pulse * 2500);
  }
  function begin() {
    offset = cur().from;
    misses = 0;
    phase = 'ecoute';
    draw();
    status.textContent = fr('Écoute la première partie…');
    loop.start(0.5);
  }

  // Glisser au doigt : la bande suit, case par case.
  let grab = null;
  strip.addEventListener('pointerdown', (e) => { if (phase === 'gagne') return; e.preventDefault(); strip.setPointerCapture?.(e.pointerId); grab = { x: e.clientX, done: 0 }; });
  strip.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const cells = Math.round((e.clientX - grab.x) / (low.clientWidth / CYCLE));
    while (grab.done < cells) { grab.done++; move(1); }
    while (grab.done > cells) { grab.done--; move(-1); }
  });
  for (const end of ['pointerup', 'pointercancel']) strip.addEventListener(end, () => { grab = null; });

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, stage, word, h('div', { class: 'ex-tools afrique-outils' }, left, check, right), keyHint('Au clavier : flèches gauche et droite, puis la barre d’espace')));
  api.key('ArrowLeft', () => move(-1));
  api.key('ArrowRight', () => move(1));
  api.key(' ', (e) => { if (!e.repeat) verify(); });
  api.onCleanup(loop.stop);
  api.progress(0, rounds.length);
  begin();
}

// ---------- Tenue : le chapeau des bergers peuls ----------
// Un cône de fibres tressées en spirale, des pièces de cuir au bord et au sommet, un bouton de cuir tout en haut.
const TENGAADE = `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M22 38Q18 62 29 75" fill="none" stroke="#7a3b22" stroke-width="2.4"/><path d="M98 38Q102 62 91 75" fill="none" stroke="#7a3b22" stroke-width="2.4"/>
<path d="M4 39Q34 26 55 1Q60 -3 65 1Q86 26 116 39Q92 51 60 51Q28 51 4 39Z" fill="#e8c583" stroke="#8a5a2a" stroke-width="2.4"/>
<path d="M44 14Q60 21 76 14M34 23Q60 34 86 23M22 32Q60 46 98 32" fill="none" stroke="#c0934f" stroke-width="2"/>
<path d="M39 18.5Q60 28 81 18.5L86 23Q60 34 34 23Z" fill="#3f7f6a"/><path d="M39 18.5Q60 28 81 18.5" fill="none" stroke="#2c5c4c" stroke-width="1.2"/>
<path d="M4 39Q28 51 60 51Q92 51 116 39L106 34.5Q88 43.5 60 43.5Q32 43.5 14 34.5Z" fill="#a8412c" stroke="#7a2a1c" stroke-width="1.8"/>
<path d="M55 1L60 -3L65 1L73 11Q60 17 47 11Z" fill="#a8412c" stroke="#7a2a1c" stroke-width="1.8"/>
<path d="M60 16.5L53 43M60 16.5L67 43M53 43H67" fill="none" stroke="#a8412c" stroke-width="3"/>
<circle cx="60" cy="-1.4" r="4.2" fill="#7a2a1c"/></g>`;

// ---------- Style ----------
const dataSVG = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
// Les pads du tambour parlant disent où est la note : la couleur de chaque note (Ré, Sol, Do) sert de repère.
const TONES = [['#ff9f43', 'Bas', 72], ['#4dabf7', 'Milieu', 42], ['#ff6b6b', 'Haut', 14]];
const css = `
.pads-kora { gap: 0; width: min(100%, 620px); }
.pads-kora .pad { max-width: none; }
.pads-kora .pad-body {
  height: 124px; margin-bottom: 7px; border-block: 7px solid #8a4b22;
  background:
    radial-gradient(circle at calc(50% - 1px) 56%, var(--c) 0 13px, #fff 13.5px 16px, transparent 16.5px),
    linear-gradient(90deg, transparent calc(50% - 3px), #9a8b6a 0, #fffdf4 calc(50% - 1px), #cbbd98 calc(50% + 2px), transparent calc(50% + 2.5px)),
    linear-gradient(#f3dfb8, #e2c188);
}
.pads-kora .pad:first-of-type .pad-body { border-radius: 16px 0 0 16px; }
.pads-kora .pad:last-of-type .pad-body { border-radius: 0 16px 16px 0; }
.pads-balafon { gap: clamp(2px, .8vw, 6px); width: min(100%, 620px); align-items: center; }
.pads-balafon .pad-body {
  height: calc(148px - var(--i) * 9px); margin-bottom: 7px; border-radius: 9px; border: 3px solid #6b3a1e;
  background:
    radial-gradient(circle at 50% 14%, #4a2614 0 3px, transparent 3.5px), radial-gradient(circle at 50% 86%, #4a2614 0 3px, transparent 3.5px),
    radial-gradient(circle at 50% 50%, var(--c) 0 12px, #fff 12.5px 15px, transparent 15.5px),
    linear-gradient(90deg, #9a5a30, #cf8a52 45%, #a8653a);
  box-shadow: 0 6px 0 #d9b98f;
}
.pads-mbira { gap: clamp(2px, .7vw, 6px); width: min(100%, 560px); align-items: flex-start; padding: 0 10px 8px; border-radius: 18px; background: linear-gradient(#7c4a28 0 34px, #96602f 34px 46px, transparent 46px); }
.pads-mbira .pad-body {
  height: calc(150px - var(--i) * 7px); margin: 8px 0 7px; border-radius: 4px 4px 50% 50% / 4px 4px 22px 22px; border: 2px solid #5c6270;
  background:
    linear-gradient(#3e424d, #3e424d) 0 26px / 100% 6px no-repeat,
    radial-gradient(circle at 50% calc(100% - 26px), var(--c) 0 13px, #fff 13.5px 16px, transparent 16.5px),
    linear-gradient(90deg, #8d95a5, #e9edf4 40%, #a7afbe);
}
.pads-djembe, .pads-dundun { align-items: flex-end; gap: clamp(8px, 3vw, 22px); padding-bottom: 28px; }
.pads-djembe .pad, .pads-dundun .pad { max-width: 128px; }
.pads-djembe .pad strong, .pads-djembe .pad small, .pads-dundun .pad strong, .pads-dundun .pad small { font-size: 0; }
.pads-djembe .pad-body, .pads-dundun .pad-body { aspect-ratio: 1; position: relative; border: 6px solid #a4552b; border-radius: 50%; background: radial-gradient(circle, #fff3da 0 60%, #ecd2a2); box-shadow: 0 7px 0 #7a3b1e; }
.pads-djembe .pad-body::after, .pads-dundun .pad-body::after { position: absolute; left: -14px; right: -14px; top: calc(100% + 13px); font-weight: 800; font-size: clamp(0.95rem, 3.8vw, 1.2rem); color: var(--ink); }
.pads-djembe .pad-body { background-repeat: no-repeat; background-position: center; background-size: 62%, 100%; }
${['basse', 'ton', 'claque'].map((sound, i) => `.pads-djembe .pad:nth-of-type(${i + 1}) .pad-body { background-image: ${dataSVG(signArt(sound))}, radial-gradient(circle, #fff3da 0 60%, #ecd2a2); }
.pads-djembe .pad:nth-of-type(${i + 1}) .pad-body::after { content: '${DJEMBE_SOUNDS[sound].label}'; }`).join('\n')}
.pads-dundun .pad-body { border-radius: 20px; border-color: #7a4a86; box-shadow: 0 7px 0 #55305f; background: linear-gradient(#f7e6c6, #ecd2a2); }
.pads-dundun .pad-body::before { content: ''; position: absolute; left: 14%; right: 14%; height: 14px; border-radius: 9px; background: var(--c); }
${TONES.map(([c, label, y]) => `.pads-dundun .pad[style*="${c}"] .pad-body::before { top: ${y}%; }
.pads-dundun .pad[style*="${c}"] .pad-body::after { content: '${label}'; }`).join('\n')}

.afrique-frappe { width: min(38px, 82%); margin: 0 auto; aspect-ratio: 1; border-radius: 30%; border: 2px solid #e3d8c4; background: #fff; display: grid; place-items: center; }
.afrique-frappe.debut { border-color: #b99a6c; }
.afrique-frappe svg { width: 84%; height: 84%; display: block; }
.afrique-frappe.now { outline: 4px solid var(--ink); outline-offset: 1px; }
.afrique-frappe.juste { animation: afriqueJuste .5s; }
@keyframes afriqueJuste { 40% { background: #c9f2dd; transform: scale(1.22); } }
.afrique-peau { position: relative; width: min(100%, 330px); aspect-ratio: 1.24; touch-action: none; border-radius: 50%; border: 9px solid #a4552b; box-shadow: 0 10px 0 #7a3b1e, inset 0 0 0 4px #d9a866; background: #fbe9c6; overflow: hidden; -webkit-user-select: none; user-select: none; }
.afrique-zone { position: absolute; border: 0; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; color: #4a2a18; touch-action: none; }
.afrique-zone strong { font-size: 1rem; }
.afrique-zone .kbd { padding: 1px 7px; border-radius: 7px; background: #fff; border: 2px solid #ded5ee; font-size: .74rem; font-weight: 800; color: var(--ink); }
.afrique-zone.ton, .afrique-zone.claque { top: 0; bottom: 0; width: 50%; }
.afrique-zone.ton { left: 0; padding-right: 27%; background: linear-gradient(90deg, #f7c667, #fbe3ae); }
.afrique-zone.claque { right: 0; padding-left: 27%; background: linear-gradient(270deg, #f29a8d, #fbd9cd); }
.afrique-zone.basse { left: 25%; right: 25%; top: 17%; bottom: 17%; border-radius: 50%; background: radial-gradient(circle, #d08a57, #e3ad7d); border: 4px solid #fbe9c6; z-index: 1; }
.afrique-main { width: 46px; height: 46px; display: block; }
.afrique-zone.basse .afrique-main { width: 54px; height: 54px; }
.afrique-signe { width: 27px; height: 27px; padding: 2px; border-radius: 9px; background: #fffaf0; }
.afrique-signe svg { width: 100%; height: 100%; display: block; }
.afrique-main svg { width: 100%; height: 100%; display: block; }
.afrique-peau { opacity: .8; transition: opacity .2s; }
.afrique-peau.pret { opacity: 1; box-shadow: 0 10px 0 #7a3b1e, inset 0 0 0 4px #d9a866, 0 0 0 6px color-mix(in srgb, var(--c) 40%, white); }
.afrique-zone.tape { animation: afriqueTape .18s; }
@keyframes afriqueTape { 40% { filter: brightness(1.22); transform: scale(.94); } }
.afrique-zone.montre { animation: afriqueMontre .34s; }
@keyframes afriqueMontre { 30% { filter: brightness(1.18) saturate(1.4); transform: scale(1.05); } }

.afrique-briques { width: min(100%, 620px); display: flex; flex-direction: column; gap: 7px; }
.afrique-rang { display: grid; grid-template-columns: 30px minmax(0, 1fr); gap: 6px; align-items: center; }
.afrique-rang > b { text-align: center; font-size: 1.25rem; color: #b8acca; }
.afrique-rang.toi > b { color: var(--ink); }
.afrique-rang > div:not(.coups) { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); position: relative; }
.afrique-rang.regle > div { padding: 2px 0; }
.afrique-temps { width: 9px; height: 9px; margin: 0 auto; border-radius: 50%; background: #e6def3; }
.afrique-temps.debut { background: #b8acca; width: 13px; height: 13px; margin-top: -2px; }
.afrique-temps.now { background: var(--ink); }
.afrique-brique { --b: #e8833a; height: 40px; margin: 0 2px; border-radius: 11px; border: 3px solid color-mix(in srgb, var(--b) 34%, white); background: color-mix(in srgb, var(--b) 11%, white); position: relative; }
.afrique-brique::before { content: ''; position: absolute; left: 7px; top: 50%; width: 11px; height: 11px; margin-top: -5.5px; border-radius: 50%; background: color-mix(in srgb, var(--b) 45%, white); }
.afrique-brique.trois { --b: #1f98a3; }
.afrique-brique.cloche { --b: #8a7a86; height: 26px; }
.afrique-brique.cloche::before { width: 8px; height: 8px; left: 4px; margin-top: -4px; }
.afrique-brique.toi { background: color-mix(in srgb, var(--b) 55%, white); border-color: var(--b); }
.afrique-brique.toi::before { background: #fff; }
.afrique-brique.now { background: color-mix(in srgb, var(--b) 40%, white); }
.afrique-brique.toi.now { background: var(--b); outline: 3px solid var(--ink); }
.afrique-brique[data-to="6"] { margin-right: 6px; }
.afrique-brique[data-from="6"] { margin-left: 6px; }
.afrique-brique.juste { animation: afriqueBrique .4s; }
@keyframes afriqueBrique { 40% { transform: scale(1.08, 1.22); background: var(--good); border-color: var(--good); } }
.afrique-ensemble { opacity: .55; }
.afrique-mains { display: flex; justify-content: center; gap: clamp(18px, 7vw, 54px); touch-action: none; }
.afrique-tambour { width: 142px; height: 142px; }
.afrique-tambour.deux { --c: #e8833a; }
.afrique-tambour.trois { --c: #1f98a3; }
.afrique-tambour.cloche { --c: #8a7a86; }
.afrique-tambour .tap-icon svg { width: 78px; height: 78px; }
.afrique-mains.seul .kbd { display: none; }

.afrique-outils { flex-wrap: nowrap; }
.afrique-outils .btn { padding-inline: clamp(12px, 4vw, 26px); font-size: clamp(1rem, 4.4vw, 1.2rem); white-space: nowrap; }
.afrique-emboite { width: min(100%, 580px); display: flex; flex-direction: column; gap: 6px; }
.afrique-emboite > small { font-weight: 800; color: var(--ink-soft); text-align: center; }
.afrique-bande { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); height: 42px; padding: 0 3px; border-radius: 12px; background: #efe6d4; }
.afrique-bande i { margin: 5px 2px; border-radius: 6px; }
.afrique-bande.une .plein { background: #2f2a3a; }
.afrique-bande.deux .plein { background: #fff; box-shadow: inset 0 0 0 3px #2f2a3a; }
.afrique-bande.zebre { height: 88px; background: #f2b45c; border-radius: 16px; overflow: hidden; }
.afrique-bande.zebre i { margin: 5px 0; border-radius: 0; }
.afrique-bande.zebre .noir { background: #2f2a3a; }
.afrique-bande.zebre .blanc { background: #fffdf8; }
.afrique-bande.zebre .trou { margin: 5px 2px; border: 3px dashed #a3641a; border-radius: 9px; }
.afrique-bande.zebre .bosse { margin: 3px 0; border-radius: 9px; background: repeating-linear-gradient(135deg, #e5533d 0 7px, #ffd0c4 7px 13px); }
.afrique-bande.zebre .melodie { display: grid; place-items: center; }
.afrique-bande.zebre .melodie::after { content: '★'; color: #ffc533; font-size: clamp(1rem, 4.4vw, 1.6rem); -webkit-text-stroke: 1px #a3641a; }
.afrique-bande .now { outline: 3px solid #e8833a; outline-offset: -1px; position: relative; z-index: 1; }
.afrique-glisse { position: relative; touch-action: none; cursor: grab; border-radius: 14px; padding-bottom: 26px; background: #d9c8a6; -webkit-user-select: none; user-select: none; }
.afrique-poignee { position: absolute; left: 0; right: 0; bottom: 0; height: 26px; line-height: 24px; text-align: center; font-weight: 800; color: #6b5330; font-size: 1.25rem; }
.afrique-glisse.glisse { animation: afriqueGlisse .16s; }
@keyframes afriqueGlisse { 50% { transform: translateY(-3px); } }
.afrique-emboite.cache .deux i, .afrique-emboite.cache .zebre i { background: none; border-color: transparent; box-shadow: none; }
.afrique-emboite.cache .zebre { position: relative; background: repeating-linear-gradient(45deg, #dfa24d 0 12px, #f2b45c 12px 24px); }
.afrique-emboite.cache .zebre::after { content: '👂'; position: absolute; inset: 0; display: grid; place-items: center; font-size: 2.4rem; }
.afrique-emboite.gagne .zebre { box-shadow: 0 0 0 5px color-mix(in srgb, var(--good) 55%, white); }
.afrique-fleche { min-width: 74px; font-size: 1.5rem; }
`;

registerKit({
  id: 'afrique',
  strings: {
    kora: { seconds: 2.9, t60: 2.7, bright: 0.72 },
    afriqueGuitare: { seconds: 1.5, t60: 1.2, bright: 0.3 },
  },
  instruments: { kora, balafon, djembe, dundun, mbira, gankogui, hosho, afriqueVoix, afriqueDoum, afriqueTambours, afriqueGuitare },
  modes: {
    afriqueKora: [0, 2, 4, 6, 7, 9, 11], // depuis Fa : toutes les touches blanches
    afriqueMbira: [0, 2, 4, 5, 7, 9, 10], // depuis Sol : toutes les touches blanches
    afriquePenta: [0, 2, 4, 7, 9],
  },
  events: {
    // Une petite vague de lagune : deux bulles sourdes.
    afriqueClapot(level) { const f = between(190, 280); calls(level, [[f, f * 1.5, 0.12], [f * 1.1, f * 1.7, 0.1]], { gain: 0.045, gap: between(0.05, 0.16) }); },
    // Une pintade qui bavarde au loin : « tchac, tchac, tchac ».
    afriquePintade(level) { calls(level, Array.from({ length: Math.round(between(3, 6)) }, () => [between(820, 940), 560, 0.05]), { type: 'triangle', gain: 0.016, gap: 0.1 }); },
    // Une tourterelle : « kou-KOU-rrou ».
    afriqueTourterelle(level) { const f = between(430, 500); calls(level, [[f, f * 1.05, 0.16], [f * 1.18, f * 1.1, 0.34], [f, f * 0.93, 0.3]], { gain: 0.026, gap: 0.07 }); },
    // Une moto qui passe dans la rue d'à côté.
    afriqueMoto(level) { calls(level, [[86, 118, 0.8], [118, 78, 1.1]], { type: 'triangle', gain: 0.03, gap: -0.1 }); },
    // Quelqu'un pose un maillet de bois.
    afriqueBois(level) { calls(level, Array.from({ length: Math.round(between(1, 3)) }, () => [between(420, 560), 300, 0.035]), { type: 'triangle', gain: 0.03, gap: between(0.1, 0.3) }); },
    // Les tisserins, dans les branches : un petit bavardage grinçant.
    afriqueTisserin(level) { calls(level, Array.from({ length: Math.round(between(4, 9)) }, () => { const f = between(1300, 2100); return [f, f * between(0.75, 1.25), 0.05]; }), { type: 'triangle', gain: 0.011, gap: 0.03 }); },
  },
  places: {
    afriqueFleuve: { beds: (l) => { bed(l, 'bandpass', 560, { Q: 0.6, gain: 0.05, lfo: 0.2, depth: 0.6 }); bed(l, 'lowpass', 240, { gain: 0.05, lfo: 0.1 }); }, events: [['afriqueClapot', 2, 5], ['afriquePintade', 6, 12]] },
    afriqueCour: { beds: (l) => bed(l, 'lowpass', 280, { gain: 0.08, lfo: 0.25 }), events: [['afriqueBois', 3, 7], ['bird', 5, 10]] },
    afriqueLagune: { beds: (l) => { bed(l, 'bandpass', 480, { Q: 0.5, gain: 0.07, lfo: 0.13, depth: 0.85 }); bed(l, 'lowpass', 220, { gain: 0.05, lfo: 0.08 }); }, events: [['afriqueClapot', 1.5, 4]] },
    afriqueVille: { beds: (l) => bed(l, 'lowpass', 210, { Q: 0.8, gain: 0.12, lfo: 0.1, depth: 0.5 }), events: [['afriqueMoto', 5, 11], ['afriqueBois', 7, 14]] },
    afriquePlateau: { beds: (l) => { bed(l, 'bandpass', 420, { Q: 1.2, gain: 0.08, lfo: 0.09, depth: 0.8 }); bed(l, 'bandpass', 900, { Q: 1, gain: 0.02, lfo: 0.2 }); }, events: [['afriqueTourterelle', 3, 8]] },
    afriqueForet: { beds: (l) => { bed(l, 'bandpass', 620, { Q: 0.5, gain: 0.05, lfo: 0.15, depth: 0.6 }); bed(l, 'lowpass', 260, { gain: 0.04, lfo: 0.1 }); }, events: [['afriqueTisserin', 2, 6], ['frog', 6, 12], ['drip', 5, 10]] },
  },
  accessory: { id: 'afriqueTengaade', name: 'Chapeau de berger peul', coversEyes: true, svg: TENGAADE },
  memory: {
    sounds: [{ id: 'kora', name: 'Kora', unlock: ['afrique', 'fleuve'] }, { id: 'mbira', name: 'Mbira', unlock: ['afrique', 'rochers'] }],
    levels: [{ id: 'afriqueKora', name: 'Les cordes de la kora', desc: '7 notes, de Fa à Mi, avec un Si qui brille', midis: [65, 67, 69, 71, 72, 74, 76], sound: 'kora', style: 'vif', lights: 'first', color: '#d9772b', unlock: ['afrique', 'fleuve'] }],
  },
  challenges: { afriqueDjembe, afriqueTrois, afriqueEmboite },
  rhythms: ['afriqueDjembe', 'afriqueTrois'],
  css,
});
