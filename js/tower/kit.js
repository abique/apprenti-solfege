// Trois sons pour la tour : le charleston (« tss »), la caisse claire et le diapason. Percussions : accent en dessous de 50.
import { filter, gain, INSTRUMENTS, noise, osc, voice } from '../instruments.js';

/** Deux petites cymbales qui se ferment ; sur un accent, elles restent ouvertes un peu plus longtemps. */
function charleston(midi, { vel = 0.75, ...opts } = {}) {
  const length = midi < 50 ? 0.22 : 0.075;
  return voice(opts, length + 0.03, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.62, t0 + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + length);
    const hiss = noise(c);
    const hp = filter(c, 'highpass', 6200, 0.9);
    const body = filter(c, 'peaking', 8600, 1.1, 7);
    hiss.connect(hp).connect(body).connect(env);
    add.source(hiss);
    add.node(hp, body);
    [4130, 5570, 7210].forEach((hz) => { const o = osc(c, 'square', hz); const g = gain(c, 0.035); o.connect(g).connect(hp); add.source(o); add.node(g); });
  });
}

/** Une peau tendue, et dessous un timbre de métal qui grésille. */
function caisseClaire(midi, { vel = 0.75, ...opts } = {}) {
  const force = vel * (midi < 50 ? 1 : 0.55);
  return voice(opts, 0.26, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(force * 0.8, t0 + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
    const wires = noise(c);
    const hp = filter(c, 'highpass', 1500, 0.7);
    const wg = gain(c, 0.62);
    wires.connect(hp).connect(wg).connect(env);
    const skin = osc(c, 'triangle', 235);
    skin.frequency.setValueAtTime(300, t0);
    skin.frequency.exponentialRampToValueAtTime(190, t0 + 0.05);
    const sg = gain(c, 0.55);
    sg.gain.setValueAtTime(0.55, t0);
    sg.gain.exponentialRampToValueAtTime(0.01, t0 + 0.11);
    skin.connect(sg).connect(env);
    add.source(wires, skin);
    add.node(hp, wg, sg);
  });
}

/** Un son tout simple, sans aucun vibrato : deux diapasons presque pareils se mettent à battre, et rien d'autre ne bouge. */
function diapason(midi, { dur = 1, vel = 0.75, ...opts } = {}) {
  const length = dur + 0.25;
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.34, t0 + 0.05);
    env.gain.setValueAtTime(vel * 0.34, t0 + dur);
    env.gain.linearRampToValueAtTime(0.0001, t0 + length);
    const hz = 440 * 2 ** ((midi - 69) / 12);
    [[1, 1], [2, 0.32], [3, 0.12]].forEach(([k, level]) => { const o = osc(c, 'sine', hz * k); const g = gain(c, level); o.connect(g).connect(env); add.source(o); add.node(g); });
  });
}

Object.assign(INSTRUMENTS, { charleston, caisseClaire, diapason });
