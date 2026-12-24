// Le banc d'essai des retards : un tambour, un curseur, et ce que l'appareil dit de lui-même.
import { COMPRESSOR_LAG, getCtx, playNote, stopMusic } from '../audio.js';
import { crackles, frameRate, gestureLag, learnLag, soundLag } from '../clock.js';
import { playInstrument } from '../instruments.js';
import { judgeLap, makeLoop, rhythmKeys, tapLine, tapPad } from '../rhythmLoop.js';
import { store } from '../storage.js';
import { h, fr } from '../ui.js';

const STEPS = 8; // un tour : quatre coups, un pas sur deux
const PULSE = 0.3;
const BEATS = [0, 2, 4, 6];
const FIREFOX = /Firefox\//.test(navigator.userAgent);
const LINUX = /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);
const LEARN = 3; // tours réguliers avant de retenir le retard
const ms = (seconds) => `${Math.round(seconds * 1000)} ms`;
const signed = (seconds) => { const n = Math.round(seconds * 1000); return `${n < 0 ? '−' : n ? '+' : ''}${Math.abs(n)} ms`; };

/** Une section pour l'écran des réglages. */
export function latencySection({ onCleanup }) {
  const dev = store.device;
  const line = tapLine();
  const facts = h('ul', { class: 'retards' });
  const word = h('p', { class: 'coups-mot', 'aria-live': 'polite' });
  const go = h('button', { class: 'btn good', type: 'button', onclick: () => (loop.running ? stop() : start()) });
  const pad = tapPad({ emoji: '🥁', label: 'Tape avec le tambour', onHit: hit });
  const image = h('input', { type: 'range', min: '-60', max: '120', step: '5', value: String(Math.round((dev.screenLag || 0) * 1000)), 'aria-label': 'Avancer l’image' });
  const imageText = h('span', {});
  const bench = h('div', { class: 'banc', hidden: true, style: '--c:var(--lav)' }, line.el, word, pad.el,
    h('label', { class: 'switch' }, 'Image', image, imageText),
    h('p', { class: 'muted' }, fr('Le trait passe sur un repère après le tambour ? Pousse le curseur vers la droite. Avant ? Vers la gauche.')));
  const safe = h('input', { type: 'checkbox', checked: Boolean(dev.safeAudio) });
  safe.onchange = () => { dev.safeAudio = safe.checked; store.saveDevice(); location.reload(); };
  // Sous Linux, Firefox garde au moins 25 ms de son d'avance, sauf si on lui en demande moins. Une page n'en a pas le droit.
  const advice = h('p', { class: 'muted', hidden: true }, fr('Pour les parents : ce Firefox garde beaucoup de son d’avance. Dans about:config, crée le nombre '),
    h('code', {}, 'media.cubeb_latency_mtg_frames'), fr(' avec la valeur 256 (ou 128 si rien ne craque), puis relance Firefox.'));
  let good = [];

  const loop = makeLoop({
    plan: () => ({ steps: STEPS, pulse: PULSE }),
    sound(i, lap, delay) { if (BEATS.includes(i)) playNote(i ? 72 : 79, { delay, dur: 0.35, vel: 0.7, quiet: true }); },
    tick(i) { if (!i) { line.turn(); tell(); } },
    frame: (x) => line.head(x),
    lapEnd: judge,
    gap: stop,
  });

  function hit() {
    playInstrument('tambour', 60, { quiet: true, kind: 'sfx' });
    const got = loop.tap();
    if (got) got.tap.mark = line.mark((got.tap.t - loop.delay) / PULSE, 'juste');
  }
  function judge(lap) {
    if (!lap.taps.length) return;
    const r = judgeLap(BEATS.map((i) => ({ t: i * PULSE })), lap.taps, { length: STEPS * PULSE, tolerance: 0.12, guess: 0, range: [-0.12 - soundLag(), 0.35] });
    lap.taps.forEach((tap, k) => tap.mark.move((tap.t - r.offset) / PULSE, r.devs[k] === null ? 'trop' : Math.abs(r.devs[k]) <= 0.03 ? 'juste' : 'presque'));
    if (!r.ok) { good = []; word.textContent = fr('Un coup sur chaque repère, bien régulier…'); return; }
    good.push(r.offset);
    if (good.length < LEARN) { word.textContent = fr(`Bien ! Encore ${LEARN - good.length}…`); return; }
    const { by } = lap.taps.at(-1);
    learnLag(by, [...good].sort((a, b) => a - b)[good.length >> 1]);
    good = [];
    word.textContent = fr(`C’est retenu pour ${{ doigt: 'le doigt', souris: 'la souris', clavier: 'le clavier' }[by]} : ${signed(gestureLag(by))}.`);
    tell();
  }
  function tell() {
    const c = getCtx();
    advice.hidden = !(FIREFOX && LINUX && c.outputLatency > 0.018);
    const block = Math.round((c.baseLatency || 0) * c.sampleRate);
    const known = Object.keys(dev.tapLag || {}).map((by) => `${by} ${signed(gestureLag(by))}`);
    facts.replaceChildren(...[
      ['Son', `${c.sampleRate / 1000} kHz${block ? `, blocs de ${block} échantillons` : ''}, un coup s’entend après ${ms(soundLag() - COMPRESSOR_LAG)}`.replace('.', ',')],
      ['Image', `${Math.round(frameRate())} par seconde, corrigée de ${ms(2 / frameRate() + (dev.screenLag || 0))}`],
      ['Gestes', known.length ? known.join(', ') : 'pas encore réglés : tape avec le tambour'],
      ...(crackles() ? [['Craquements', String(crackles())]] : []),
    ].map(([name, text]) => h('li', {}, h('strong', {}, name), ' ', fr(text))));
  }
  function showImage() { imageText.textContent = signed(dev.screenLag || 0); }
  image.oninput = () => { dev.screenLag = Number(image.value) / 1000; store.saveDevice(); showImage(); };

  function label() { go.textContent = loop.running ? '⏹ Arrêter' : '▶ Vérifier les retards'; }
  function start() {
    good = [];
    bench.hidden = false;
    word.textContent = fr('Écoute, puis tape avec le tambour.');
    line.draw(STEPS, BEATS.map((x) => ({ x })));
    loop.start(0.6);
    pad.ready(true);
    label();
  }
  function stop() {
    if (loop.running) stopMusic();
    loop.stop();
    pad.ready(false);
    line.head(null);
    label();
  }
  const keys = {};
  rhythmKeys((k, fn) => { keys[k] = fn; }, pad.key);
  const onKey = (e) => {
    const fn = loop.running && e.target !== image && (keys[e.key] || keys[e.code]);
    if (fn) { e.preventDefault(); fn(e); }
  };
  window.addEventListener('keydown', onKey);
  onCleanup(() => { stop(); window.removeEventListener('keydown', onKey); });
  label();
  showImage();
  return h('section', { class: 'card form-section' },
    h('h3', {}, 'Rythme : son, gestes et image'),
    h('p', { class: 'muted', style: 'margin:0' }, fr('Chaque appareil a de petits retards. L’appli les corrige toute seule ; ici, tu peux les voir et les affiner.')),
    h('div', { class: 'row' }, go), facts, advice, bench,
    h('p', { class: 'muted', style: 'margin:0' }, fr('Un casque sans fil ajoute un long retard : pour le rythme, mieux vaut un casque à fil ou les haut-parleurs.')),
    // Firefox choisit seul la taille de ses blocs : la case n'y changerait rien.
    !FIREFOX && h('label', { class: 'switch' }, safe, fr('Le son craque ? Le rendre plus sûr (un peu moins rapide)')));
}
