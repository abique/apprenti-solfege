// Mesure les retards dans la page (node dev/aventure.mjs latence). On écoute ce qui sort du contexte audio, juste avant la carte son.
//   du geste au son : on touche le bouton de chaque jeu de rythme, et on compte jusqu'au premier échantillon audible ;
//   la boucle : le tambour tombe-t-il à intervalles égaux, et la case s'allume-t-elle quand on l'entend ?
export default async (T) => {
  const load = (f) => import(new URL(f, document.baseURI).href);
  const [{ ALL_RHYTHM_GAMES }, { rhythmGame }, clock] = await Promise.all(['js/rhythm.js', 'js/rhythmLoop.js', 'js/clock.js'].map(load));
  const connect = AudioNode.prototype.connect;
  let out = null;
  AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination) out ||= this; return connect.call(this, d, ...a); };
  const c = T.getCtx();
  AudioNode.prototype.connect = connect;
  const code = `registerProcessor('oreille', class extends AudioWorkletProcessor { process(i) { const x = i[0][0]; if (x?.some((v) => Math.abs(v) > 1e-6)) this.port.postMessage([currentFrame, x.slice()]); return true; } })`;
  await c.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
  await c.resume();
  const ear = new AudioWorkletNode(c, 'oreille', { channelCount: 1, channelCountMode: 'explicit' });
  const mute = new GainNode(c, { gain: 0 });
  out.connect(ear).connect(mute).connect(c.destination);
  let blocks = [];
  ear.port.onmessage = (e) => blocks.push(e.data);
  const sr = c.sampleRate;
  const freeze = (ms) => { const end = performance.now() + ms; while (performance.now() < end); };
  const lines = [];

  T.player({ done: Object.fromEntries(ALL_RHYTHM_GAMES.filter((g) => g.step).map((g) => [g.adv.id, g.adv.steps.map((s) => s.id)])) });
  const worst = [];
  for (const g of ALL_RHYTHM_GAMES) {
    await T.go(`#/rhythm/${g.id}/0`);
    await T.sleep(700);
    const pads = T.all('.ex-stage button').filter((b) => b.offsetWidth);
    const got = [];
    for (const pad of pads) {
      freeze(800); // la boucle se met en pause toute seule : on n'entend plus que le bouton
      await T.sleep(900);
      blocks = [];
      const at = c.currentTime * sr;
      T.hitOn(pad);
      await T.sleep(200);
      const heard = blocks.filter(([f]) => f >= at - 128);
      const peak = Math.max(0, ...heard.map(([, x]) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
      const first = heard.map(([f, x]) => { const k = x.findIndex((v) => Math.abs(v) > peak * 0.05); return k < 0 ? null : f + k; }).find((f) => f !== null);
      got.push(first === undefined ? NaN : ((first - at) / sr) * 1000);
    }
    worst.push(...got);
    lines.push(`  ${g.id.padEnd(20)} ${got.map((v) => `${v.toFixed(1)} ms`).join('   ')}`);
  }

  await T.go('#/home');
  await T.sleep(600);
  blocks = [];
  const lit = [];
  const game = rhythmGame({
    later: (fn, ms) => setTimeout(fn, ms), hint: '', cells: (r) => r.steps.map(() => document.createElement('i')), model() {}, ready() {}, onWin() {}, onTrouble() {},
    // Fabriquer un son prend plus ou moins de temps : le tambour doit rester régulier.
    guide(i, lap, delay) { freeze(Math.random() * 6); T.INSTRUMENTS.tambour(60, { delay, vel: 0.9, quiet: true }); },
    onTick(i, lap) { lit.push({ due: lap.start + i * lap.pulse, seen: clock.heardAt() + clock.screenLag() }); },
  });
  game.start({ name: '', steps: Array(8).fill({}), pulse: 0.25, examples: 9 });
  await T.sleep(8000);
  game.stop();
  await T.sleep(400);
  const peak = Math.max(...blocks.map(([, x]) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
  const hits = [];
  for (const [f, x] of blocks) x.forEach((v, k) => { if (Math.abs(v) > peak * 0.25 && (f + k) / sr - (hits.at(-1) ?? -1) > 0.17) hits.push((f + k) / sr); });
  const late = lit.map(({ due }) => hits.reduce((a, b) => (Math.abs(b - due) < Math.abs(a - due) ? b : a)) - due);
  const mid = [...late].sort((a, b) => a - b)[late.length >> 1];
  const uneven = Math.max(...late.map((v) => Math.abs(v - mid))) * 1000;
  const image = Math.max(...lit.map(({ due, seen }) => Math.abs(seen - due))) * 1000;
  lines.push(`Tambour : écart le plus grand à la grille ${uneven.toFixed(2)} ms (${hits.length} coups)`, `Image et son : écart le plus grand ${image.toFixed(1)} ms, à ${Math.round(clock.frameRate())} images par seconde`);
  lines.unshift(`Appareil : ${sr} Hz, blocs de ${Math.round((c.baseLatency || 0) * sr) || '?'} échantillons, sortie ${((c.outputLatency || 0) * 1000).toFixed(1)} ms`);
  const slow = Math.max(...worst.map((v) => (Number.isNaN(v) ? 999 : v)));
  return { text: lines.join('\n'), ok: slow < 20 && uneven < 1 && image < 1000 / clock.frameRate() + 3 };
};
