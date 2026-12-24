// Le moteur des jeux de rythme : une mesure qui tourne en boucle, sans jamais s'arrêter entre deux essais.
//
//   exemple ─► à toi ─► à toi ─► à toi …        (« Écouter l'exemple » remet l'exemple au tour suivant)
//
//   makeLoop    : l'horloge. Elle prévoit les sons un peu à l'avance et dit où on en est.
//   tapLine     : la ligne de retour, qui montre où chaque coup est tombé.
//   rhythmGame  : le jeu complet (exemple, tours, conseils), pour les aventures et la section « Jeux de rythme ».
//   judgeLap    : compare les coups d'un tour au modèle. judgeFree : pareil, sans tempo imposé (mémoire de rythme).
import { getCtx, LEAD, stopMusic, together } from './audio.js';
import { gesture, halfFrame, heardAt, learnLag, seenAt, soundLag, tapTime } from './clock.js';
import { h, fr, pick, animate } from './ui.js';

// ---------- Juger ----------
/**
 * Compare les coups d'un tour au rythme attendu. Le retard du matériel (son, écran) est retiré : on juge la régularité.
 * Le tour est vu comme un cercle : un coup un peu en avance sur le premier temps compte pour ce premier temps.
 * @param {{t:number, kind?:string}[]} expected  secondes depuis le début du tour ; `kind` : quel son, s'il y en a plusieurs
 * @param {{t:number, kind?:string}[]} taps      pareil
 * @param {{length:number, tolerance?:number, guess?:number, range?:[number, number], anySound?:boolean}} options
 *   length : durée du tour ; guess : retard supposé ; range : retards possibles ;
 *   anySound : seul le moment compte (un mauvais son est signalé dans swapped, mais le tour reste bon)
 * @returns {{ok:boolean, matched:number, missed:number[], extra:number[], swapped:number[], offset:number, devs:(number|null)[]}}
 *   missed : rangs des coups oubliés ; extra et swapped : rangs des coups en trop, et des coups au bon moment mais avec le
 *   mauvais son ; devs : écart de chaque coup avec sa place (secondes, null s'il est en trop)
 */
export function judgeLap(expected, taps, { length, tolerance = 0.13, guess = 0, range = [-0.12, 0.35], anySound = false }) {
  const away = (a, b) => ((((a - b + length / 2) % length) + length) % length) - length / 2;
  const pairUp = (offset) => {
    const devs = taps.map(() => null);
    const place = taps.map(() => -1);
    const missed = [];
    // D'abord les coups qui ont le bon son (deux mains peuvent tomber ensemble), puis les autres.
    let waiting = expected.map((_, i) => i);
    for (const sameSound of [true, false]) {
      waiting = waiting.filter((i) => {
        const e = expected[i];
        let best = -1;
        taps.forEach((tap, k) => {
          if (place[k] >= 0 || (sameSound && (tap.kind ?? null) !== (e.kind ?? null))) return;
          const d = Math.abs(away(tap.t - offset, e.t));
          if (d <= tolerance && (best < 0 || d < Math.abs(away(taps[best].t - offset, e.t)))) best = k;
        });
        if (best < 0) return true;
        place[best] = i;
        devs[best] = away(taps[best].t - offset, e.t);
        return false;
      });
    }
    missed.push(...waiting);
    const errors = missed.length + place.filter((p) => p < 0).length;
    return { offset, devs, place, missed, errors, sum: devs.reduce((s, d) => s + Math.abs(d ?? 0), 0) + 0.2 * Math.abs(offset - guess) };
  };
  const inRange = (o) => o >= range[0] - 1e-9 && o <= range[1] + 1e-9;
  // Plusieurs retards possibles : on garde celui qui explique le mieux les coups.
  const offsets = [guess, ...taps.flatMap((tap) => expected.map((e) => away(tap.t, e.t)))].filter(inRange);
  let best = null;
  for (const o of offsets.length ? offsets : [Math.min(range[1], Math.max(range[0], guess))]) {
    const p = pairUp(o);
    if (!best || p.errors < best.errors || (p.errors === best.errors && p.sum < best.sum - 1e-9)) best = p;
  }
  // Le retard retenu est celui du milieu : un seul coup de travers ne le déplace pas.
  const good = best.devs.filter((d) => d !== null).sort((a, b) => a - b);
  if (good.length) {
    const centred = best.offset + (good[(good.length - 1) >> 1] + good[good.length >> 1]) / 2;
    if (inRange(centred)) { const p = pairUp(centred); if (p.errors <= best.errors) best = p; }
  }
  const extra = best.place.flatMap((p, k) => (p < 0 ? [k] : []));
  const swapped = best.place.flatMap((p, k) => (p >= 0 && (expected[p].kind ?? null) !== (taps[k].kind ?? null) ? [k] : []));
  const matched = expected.length - best.missed.length;
  const allowed = expected.length >= 6 ? 1 : 0; // sur un long rythme, une petite erreur est permise
  return { ok: matched > 0 && best.missed.length + extra.length + (anySound ? 0 : swapped.length) <= allowed, matched, missed: best.missed, extra, swapped, offset: best.offset, devs: best.devs };
}

/**
 * Rythme rejoué librement : le premier coup donne le départ, l'enfant choisit sa vitesse, et elle peut glisser un peu.
 * On compare chaque écart entre deux coups à celui du modèle.
 * @param {number[]} expected  places des coups, en pas (0, 2, 3…)
 * @param {number[]} taps      instants des coups, en secondes
 * @param {number} pulse       durée d'un pas dans le modèle
 * @returns {{ok:boolean, why:''|'moins'|'plus'|'vite'|'lent'|'place', places:number[], wrong:number[]}}
 *   places : où sont tombés les coups, en pas ; wrong : rangs des coups mal placés
 */
export function judgeFree(expected, taps, pulse) {
  const n = Math.min(expected.length, taps.length);
  // La vitesse de l'enfant : la pente de la droite qui passe au plus près de ses coups.
  const mean = (list) => list.slice(0, n).reduce((s, v) => s + v, 0) / n;
  const [mt, me] = n ? [mean(taps), mean(expected)] : [0, 0];
  let [up, down] = [0, 0];
  for (let i = 0; i < n; i++) { up += (expected[i] - me) * (taps[i] - mt); down += (expected[i] - me) ** 2; }
  const own = down ? up / down : pulse;
  let step = Math.min(pulse * 1.7, Math.max(pulse * 0.55, own));
  const places = taps.slice(0, 1).map(() => expected[0]);
  const wrong = [];
  for (let i = 1; i < taps.length; i++) {
    const dt = taps[i] - taps[i - 1];
    if (i >= n) { places.push(places[i - 1] + dt / step); wrong.push(i); continue; }
    const gap = expected[i] - expected[i - 1];
    places.push(expected[i - 1] + dt / step);
    if (Math.abs(dt / step - gap) > Math.max(0.5, gap * 0.2)) wrong.push(i); else step = 0.75 * step + (0.25 * dt) / gap;
  }
  const why = taps.length < expected.length ? 'moins' : taps.length > expected.length ? 'plus'
    : own < pulse * 0.55 ? 'vite' : own > pulse * 1.7 ? 'lent' : wrong.length ? 'place' : '';
  return { ok: !why, why, places, wrong };
}

// ---------- L'horloge ----------
/**
 * Une boucle : chaque tour est décrit par plan(n), et suit le précédent sans trou.
 * Les coups et l'image sont placés sur l'heure du son entendu (voir clock.js).
 * @param {{
 *   plan: (n:number) => {steps:number, pulse:number},   le tour n (il peut porter d'autres informations)
 *   sound: (i:number, lap:object, delay:number) => void  programmer les sons du pas i
 *   tick?: (i:number, lap:object) => void                on entend le pas i
 *   frame?: (x:number, lap:object) => void               à chaque image : où on en est dans le tour, en pas
 *   lapEnd?: (lap:object) => void                        le tour est fini, tous ses coups sont arrivés
 *   gap?: () => void                                     la page a été cachée : la boucle s'est arrêtée
 * }} hooks
 */
export function makeLoop({ plan, sound, tick, frame, lapEnd, gap }) {
  let laps = [];
  let raf = 0;
  let last = 0;
  let count = 0;
  let delay = 0; // ce que l'enfant ajoute aux retards connus de l'appareil

  function add(start) {
    const lap = { n: count, start, next: 0, shown: -1, ended: false, taps: [], ...plan(count) };
    count++;
    laps.push(lap);
    return lap;
  }
  const endOf = (lap) => lap.start + lap.steps * lap.pulse;

  function run(ms) {
    raf = requestAnimationFrame(run);
    const now = getCtx().currentTime;
    if (now - last > 0.7) { stop(); gap?.(); return; }
    last = now;
    let lap = laps.at(-1);
    // Un demi-pas avant la fin d'un tour, le suivant doit exister : un coup peut arriver en avance.
    const ahead = now + Math.max(0.3, lap.pulse / 2 + 0.12);
    while (lap.start + lap.next * lap.pulse < ahead) {
      if (lap.next === lap.steps) { lap = add(endOf(lap)); continue; }
      // Tous les sons d'un pas partent de la même heure, même si les fabriquer prend un peu de temps.
      const { next } = lap;
      together(() => sound(next, lap, Math.max(0, lap.start + next * lap.pulse - getCtx().currentTime - LEAD)));
      lap.next++;
    }
    const seen = seenAt(ms);
    const heard = heardAt();
    for (const l of [...laps]) {
      const x = (seen - l.start) / l.pulse;
      const step = Math.floor(x + halfFrame() / l.pulse);
      if (step >= 0 && step < l.steps && step > l.shown) { l.shown = step; tick?.(step, l); }
      if (x >= 0 && x < l.steps) frame?.(x, l);
      if (!l.ended && heard >= endOf(l) - l.pulse / 2 + delay + 0.04) {
        l.ended = true;
        lapEnd?.(l);
        if (!raf) return; // la partie s'est arrêtée là
      }
    }
    laps = laps.filter((l) => !l.ended || heard < endOf(l) + 0.2);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    laps = [];
  }
  return {
    start(lead = 0.25) {
      stop();
      count = 0;
      last = getCtx().currentTime;
      add(last + 0.03 + lead);
      raf = requestAnimationFrame(run);
    },
    stop,
    get running() { return !!raf; },
    set delay(d) { delay = d; },
    get delay() { return delay; },
    /** Range un coup dans son tour. @returns {{lap:object, tap:{t:number, by:string, kind?:string}}|null} t : secondes depuis le début du tour ; by : doigt, souris ou clavier */
    tap(kind) {
      if (!raf) return null;
      const at = tapTime();
      const lap = laps.find((l) => !l.ended && at - delay >= l.start - l.pulse / 2 && at - delay < endOf(l) - l.pulse / 2);
      if (!lap) return null;
      const tap = { t: at - lap.start, by: gesture().by, ...(kind != null && { kind }) };
      lap.taps.push(tap);
      return { lap, tap };
    },
  };
}

// ---------- La ligne de retour ----------
/** La ligne sous le rythme : un repère par coup attendu, un curseur, et une marque là où chaque coup est tombé. */
export function tapLine() {
  const goals = h('div', { class: 'coups-buts' });
  const head = h('i', { class: 'coups-tete' });
  const el = h('div', { class: 'coups', 'aria-hidden': 'true' }, goals, head);
  let steps = 8;
  let lanes = [undefined];
  let layer = null;
  const at = (x) => `${Math.min(100, Math.max(0, ((x + 0.5) / steps) * 100)).toFixed(2)}%`;
  const row = (kind) => `${((Math.max(0, lanes.indexOf(kind)) + 0.5) / lanes.length) * 100}%`;
  return {
    el,
    /** goals : [{ x (en pas), kind }] ; kinds : les sons, de haut en bas, quand il y en a plusieurs. */
    draw(count, targets, kinds = [undefined]) {
      steps = count;
      lanes = kinds;
      layer = null;
      el.style.setProperty('--n', count);
      el.style.setProperty('--lanes', lanes.length);
      el.replaceChildren(goals, head);
      goals.replaceChildren(...targets.map((g) => h('i', { style: `left:${at(g.x)};top:${row(g.kind)}` })));
      head.style.opacity = 0;
    },
    head(x) { head.style.opacity = x == null ? 0 : 1; if (x != null) head.style.left = at(x); },
    /** Nouveau tour : les marques d'avant s'effacent doucement. */
    turn() {
      el.querySelectorAll('.coups-tour.vieux').forEach((l) => l.remove());
      layer?.classList.add('vieux');
      layer = null;
      [...goals.children].forEach((g) => { g.className = ''; });
    },
    mark(x, quality, kind) {
      if (!layer) { layer = h('div', { class: 'coups-tour' }); el.append(layer); }
      const m = h('b', { class: quality, style: `left:${at(x)};top:${row(kind)}` });
      layer.append(m);
      return { move(to, q) { m.style.left = at(to); m.className = q; } };
    },
    miss(i) { goals.children[i]?.classList.add('manque'); },
    got(i) { goals.children[i]?.classList.add('fait'); },
  };
}

/** Juste (vert), presque (jaune) ou de trop (gris). */
const quality = (dev, tolerance) => (dev === null || Math.abs(dev) > tolerance ? 'trop' : Math.abs(dev) <= 0.065 ? 'juste' : 'presque');

// ---------- Le jeu ----------
const GOOD = ['Pile dessus !', 'Oui, c’est ça !', 'Super, encore !', 'Quel rythme !'];
const HELP_EVERY = 3; // tours ratés d'affilée avant un coup de pouce
const PATIENCE = 8; // tours sans rien jouer avant de se mettre en pause

/**
 * Une manche : { name, steps:(null|{kind?, strong?, also?})[], pulse, examples?, need?, ghost?, ear? }
 *   also : un deuxième son au même moment (les deux mains ensemble) ;
 *   examples : tours d'exemple au début (0 : un tour pour compter, puis à toi) ; need : tours réussis à faire ;
 *   ghost : tours où la musique se tait et où il faut continuer tout seul.
 * @param {{
 *   later: Function, hint: string,
 *   kinds?: string[], anySound?: boolean,                 les sons, de haut en bas ; anySound : on ne juge que le moment
 *   cells: (round:object) => HTMLElement[],              les cases du rythme (une par pas, ou plus larges : data-at)
 *   guide: (i:number, lap:object, delay:number) => void, le tambour qui garde la pulsation
 *   model: (step:object, delay:number, vel:number) => void,
 *   ready: (on:boolean) => void,                          c'est à l'enfant de jouer
 *   listenText?: (round:object, lap:object) => string, playText?: string|((round:object) => string),
 *   onWin: (errors:number) => void, onTrouble: (message:string) => void,
 *   place?: (cells:HTMLElement[], round:object) => void,  ranger les cases ailleurs que sur une ligne
 *   onTick?: (i:number, lap:object) => void,              on entend le pas i
 *   advise?: (result:object, lap:object, round:object) => string|null,  un conseil propre à ce jeu
 * }} options
 */
export function rhythmGame({ later, kinds, anySound = false, hint, cells, guide, model, ready, listenText, playText = 'À toi ! La musique tourne.', onWin, onTrouble, place, onTick, advise }) {
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const word = h('p', { class: 'coups-mot', 'aria-live': 'polite' });
  const lights = h('div', { class: 'coups-tours', 'aria-hidden': 'true' });
  const grid = h('div', { class: 'rythme-cases', 'aria-hidden': 'true' });
  const line = tapLine();
  const button = h('button', { class: 'btn ghost', type: 'button', onclick: () => example() }, '🔁 Écouter l’exemple');
  let round = null;
  let boxes = [];
  let onsets = [];
  let examples = 0;
  let good = 0; // tours réussis dans cette manche
  let bad = 0; // tours ratés d'affilée
  let help = 0;
  let idle = 0;
  let errors = 0;
  let warm = true; // le premier tour ne compte pas s'il est incomplet : on prend le train en marche
  let sure = false; // le retard de l'appareil est connu
  let by = 'souris'; // doigt, souris ou clavier
  let ghosts = 0; // place dans le cycle « avec le tambour, puis tout seul »
  let alone = []; // résultats des tours joués tout seul

  const loop = makeLoop({
    plan(n) {
      const mode = examples > 0 ? 'example' : n === 0 ? 'count' : round.ghost && ghosts > 0 ? 'ghost' : 'play';
      if (examples > 0) examples--;
      const left = examples; // exemples qui suivent encore celui-ci
      if (round.ghost && (mode === 'play' || mode === 'ghost')) ghosts = (ghosts + 1) % (round.ghost + 1);
      return { mode, left, help, steps: round.steps.length, pulse: round.pulse * (1 + 0.1 * Math.min(help, 3)), last: mode === 'ghost' && ghosts === 0 };
    },
    sound(i, lap, delay) {
      if (lap.mode !== 'ghost') guide(i, lap, delay);
      const step = round.steps[i];
      if (!step) return;
      if (lap.mode === 'example') model(step, delay, 0.8, lap);
      else if (lap.mode === 'play' && help && !round.ghost) model(step, delay, 0.3, lap); // un modèle tout doux, pour jouer avec
    },
    tick(i, lap) {
      if (i === 0) enter(lap);
      if (lap.mode === 'example' && i >= lap.steps / 2 && !examples) status.textContent = 'Prépare-toi…';
      if (lap.mode === 'count') status.textContent = 'On compte…';
      boxes.forEach((b) => b.classList.toggle('now', lap.mode !== 'ghost' && i >= b.from && i < b.to));
      onTick?.(i, lap);
    },
    frame(x, lap) { line.head(lap.mode === 'ghost' ? null : x); },
    lapEnd(lap) {
      if (lap.mode === 'play') { if (round.ghost) check(lap); else judge(lap); }
      if (lap.mode === 'ghost') judgeAlone(lap);
    },
    gap: () => pause(),
  });

  function enter(lap) {
    const playing = lap.mode === 'play' || lap.mode === 'ghost';
    ready(playing);
    button.disabled = lap.mode === 'example';
    if (lap.mode === 'example') { word.textContent = ''; status.textContent = fr(listenText?.(round, lap) ?? `Écoute : « ${round.name} »`); }
    if (lap.mode === 'play') status.textContent = fr(round.ghost ? 'Tape avec le tambour…' : typeof playText === 'function' ? playText(round) : playText);
    if (lap.mode === 'ghost') status.textContent = fr('Chut ! Le tambour se cache : continue tout seul…');
    line.el.classList.toggle('cache', lap.mode === 'ghost');
    if (lap.mode !== 'ghost') open(lap);
  }
  /** Les marques d'un nouveau tour. Un premier coup en avance peut l'ouvrir un peu avant. */
  function open(lap) {
    if (lap.open) return;
    lap.open = true;
    line.turn();
  }
  const tolerance = () => (round.tolerance ?? Math.min(round.pulse * 0.62, 0.13)) + 0.02 * Math.min(help, 2);
  const targets = (lap) => onsets.map(({ i, kind }) => ({ t: i * lap.pulse, kind }));

  /** Un coup de l'enfant. @returns {{step:number, good:boolean}|null} le pas le plus proche, et s'il attendait ce son */
  function hit(kind) {
    if (!round) return null;
    if (!loop.running) { resume(); return null; }
    const got = loop.tap(kind);
    if (!got || !['play', 'ghost'].includes(got.lap.mode)) return null;
    const { lap, tap } = got;
    by = tap.by;
    if (lap.mode === 'play') open(lap);
    const x = (tap.t - loop.delay) / lap.pulse;
    // Un premier avis tout de suite ; il est précisé à la fin du tour.
    const near = Math.min(...onsets.filter((o) => anySound || o.kind === kind).map((o) => Math.abs(((x - o.i + lap.steps * 1.5) % lap.steps) - lap.steps / 2))) * lap.pulse;
    tap.mark = line.mark(x, quality(near, tolerance()), kind);
    const step = ((Math.round(x) % lap.steps) + lap.steps) % lap.steps;
    return { step, good: near <= tolerance() };
  }

  /** Remet les marques d'un tour à leur vraie place, et montre les coups oubliés. */
  function settle(lap, r) {
    lap.taps.forEach((tap, k) => tap.mark?.move((tap.t - r.offset) / lap.pulse, !anySound && r.swapped.includes(k) ? 'autre' : quality(r.devs[k], tolerance())));
    onsets.forEach((_, i) => (r.missed.includes(i) ? line.miss(i) : line.got(i)));
  }
  function learn(r) {
    loop.delay = r.offset;
    sure = true;
  }
  const verdict = (text, cls = '') => { word.textContent = fr(text); word.className = `coups-mot ${cls}`; animate(word, 'pop'); };
  const compare = (lap, options) => judgeLap(targets(lap), lap.taps, { length: lap.steps * lap.pulse, tolerance: tolerance(), guess: loop.delay, range: range(), anySound, ...options });
  // Au début, on accepte large : un casque sans fil en retard, ou un enfant qui se cale sur le son de ses propres coups.
  const range = () => (sure && bad < 2 ? [loop.delay - 0.11, loop.delay + 0.11] : [-0.12 - soundLag(), 0.35]);
  function drawLights() {
    const need = round.need ?? 2;
    lights.replaceChildren(...(need > 1 ? Array.from({ length: need }, (_, i) => h('span', { class: i < good ? 'on' : '' }, '★')) : []));
  }

  /** Personne ne joue : un rappel, puis une pause. @returns {boolean} */
  function silent(lap) {
    if (lap.taps.length) { idle = 0; return false; }
    idle++;
    warm = true;
    if (idle === 2) verdict('La musique t’attend : tape quand les ronds pleins s’allument.');
    if (idle >= PATIENCE) pause();
    return true;
  }
  function judge(lap) {
    if (silent(lap)) return;
    const r = compare(lap);
    settle(lap, r);
    if (r.ok) {
      learn(r);
      warm = false;
      bad = 0;
      good++;
      drawLights();
      verdict(r.swapped.length ? 'Bon rythme ! Et avec les deux sons, fort et léger ?' : pick(GOOD), 'bien');
      if (good >= (round.need ?? 2)) win();
      return;
    }
    if (warm && !r.extra.length && (anySound || !r.swapped.length)) { warm = false; verdict('C’est parti, on continue !'); return; }
    warm = false;
    errors++;
    const special = advise?.(r, lap, round);
    verdict(advice(r));
    trouble(special ?? (!anySound && r.swapped.length ? 'Le rythme est bon ! Mais un coup s’est trompé de son.' : null));
  }
  const advice = (r) => (!anySound && r.swapped.length && !r.missed.length && !r.extra.length ? 'Bon rythme, mais pas le bon son !'
    : r.extra.length && r.missed.length ? 'Presque ! Regarde où tes coups sont tombés.'
      : r.extra.length > 1 ? `${r.extra.length} coups de trop : on ne tape pas sur les vides.`
        : r.extra.length ? 'Un coup de trop !'
          : r.missed.length > 1 ? `Il manque ${r.missed.length} coups.` : 'Il manque un coup !');
  function trouble(message) {
    bad++;
    if (bad % HELP_EVERY) return;
    help++;
    onTrouble(message ?? (help === 1 ? hint : 'Je ralentis un peu, et je joue tout doucement avec toi.'));
  }

  // --- La pulsation fantôme : d'abord avec le tambour (on règle la montre), puis tout seul.
  function check(lap) {
    alone = [];
    if (silent(lap)) { ghosts = 0; return; }
    const r = compare(lap);
    settle(lap, r);
    if (r.ok) learn(r);
    verdict(r.ok ? 'Bien calé !' : 'Écoute le tambour, et pose-toi dessus.', r.ok ? 'bien' : '');
  }
  function judgeAlone(lap) {
    const r = compare(lap, { tolerance: Math.min(lap.pulse * 0.36, 0.14 + 0.02 * alone.length + 0.03 * Math.min(help, 2)), range: [loop.delay, loop.delay] });
    alone.push(r);
    if (!lap.last) return;
    // Le tambour revient : on découvre où les coups sont tombés.
    line.el.classList.remove('cache');
    if (!alone.some((a) => a.matched)) { if (!silent(lap)) verdict('Même sans tambour, on continue à taper !'); return; }
    idle = 0;
    if (alone.every((a) => a.ok)) {
      good++;
      bad = 0;
      drawLights();
      verdict('Toujours pile dessus ! Tu as un tambour dans la tête.', 'bien');
      if (good >= (round.need ?? 1)) win();
      return;
    }
    errors++;
    const drift = alone.flatMap((a) => a.devs.filter((d) => d !== null));
    const mean = drift.reduce((s, d) => s + d, 0) / Math.max(1, drift.length);
    verdict(alone.some((a) => a.extra.length > 1) || mean < -0.05 ? 'Tu as accéléré ! Compte dans ta tête, tranquille.' : mean > 0.05 ? 'Tu as ralenti ! Garde l’élan.' : 'Presque ! Un temps s’est perdu.');
    trouble(null);
  }

  function win() {
    const n = errors;
    learnLag(by, loop.delay); // ce retard fait maintenant partie de l'appareil
    loop.delay = 0;
    round = null;
    loop.stop(); // les sons déjà prévus finissent la mesure, jusqu'au premier temps
    ready(false);
    line.head(null);
    line.el.classList.remove('cache');
    boxes.forEach((b) => b.classList.remove('now'));
    button.disabled = true;
    status.textContent = '✨';
    onWin(n);
  }
  function halt() {
    loop.stop();
    stopMusic();
    ready(false);
    line.head(null);
    boxes.forEach((b) => b.classList.remove('now'));
    button.disabled = false;
  }
  function pause() {
    if (!round) return;
    halt();
    idle = 0;
    status.textContent = fr('Pause ! Tape pour repartir.');
    ready(true);
  }
  function resume(listen = 0) {
    warm = true;
    ghosts = 0;
    alone = [];
    examples = listen;
    if (!sure) loop.delay = 0;
    loop.start();
  }
  function example() {
    if (!round) return;
    if (!loop.running) { stopMusic(); resume(1); return; }
    examples = 1;
    ghosts = 0;
    warm = true; // après l'exemple, on reprend le train en marche
    button.disabled = true;
    word.textContent = fr('L’exemple arrive au prochain tour…');
  }

  return {
    status, word, lights, grid, line, button, hit, example,
    /** Une case plus large qu'un pas dit où elle commence et finit : data-from, data-to. */
    start(next) {
      stopMusic();
      loop.stop();
      round = next;
      good = bad = help = idle = errors = 0;
      onsets = round.steps.flatMap((s, i) => (s ? [s.kind, ...(s.also ? [s.also] : [])].map((kind) => ({ i, kind })) : []));
      // Petit écran : on descend juste assez pour voir les boutons, sans rien faire s'ils sont déjà visibles.
      later(() => button.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 700);
      boxes = cells(round);
      boxes.forEach((b, i) => { b.from = Number(b.dataset.from ?? i); b.to = Number(b.dataset.to ?? i + 1); });
      if (place) place(boxes, round); else grid.replaceChildren(...boxes);
      grid.style.setProperty('--n', round.steps.length);
      line.draw(round.steps.length, round.ear ? [] : onsets.map((o) => ({ x: o.i, kind: o.kind })), kinds);
      line.el.classList.remove('cache');
      word.textContent = '';
      drawLights();
      later(() => { if (round === next && !loop.running) resume(round.examples ?? 2); }, 350);
    },
    stop() { round = null; loop.stop(); },
  };
}

// ---------- Taper : au doigt, à la souris, au clavier ----------
// Les touches sont repérées par leur place (e.code) : les mêmes doigts sur un clavier français, anglais ou japonais.
const letters = (list) => [...list].map((c) => `Key${c}`);
const LEFT_HAND = [...letters('QWERTASDFGZXCVB'), 'ArrowLeft'];
const RIGHT_HAND = [...letters('YUIOPHJKLNM'), 'Semicolon', 'Comma', 'ArrowRight'];

/**
 * Les touches d'un jeu de rythme. Un son : la barre d'espace, une lettre, une flèche, tout marche.
 * Deux sons : une main chacun, le premier à gauche (et sur la barre d'espace), le second à droite.
 * @param {(key:string, fn:(e:KeyboardEvent) => void) => void} key  api.key
 */
export function rhythmKeys(key, first, second = first) {
  const once = (fn) => (e) => { if (!e.repeat) fn(e); };
  for (const k of [' ', ...LEFT_HAND]) key(k, once(first));
  for (const k of RIGHT_HAND) key(k, once(second));
  if (second === first) for (const k of ['ArrowUp', 'ArrowDown']) key(k, once(first));
}
/** Le rappel des touches, caché sur les écrans sans clavier ni souris. */
export const keyHint = (text = 'Au clavier : la barre d’espace, ou n’importe quelle lettre') => h('p', { class: 'kbd-hint muted' }, fr(text));

/** Le gros bouton rond. L'écoute se fait au toucher (pointerdown), sans attendre que le doigt se lève. */
export function tapPad({ icon, emoji, label = 'Tape ici', cls = '', kbd, onHit }) {
  const el = h('button', { class: `tap-pad ${cls}`, type: 'button' }, icon ? h('span', { class: 'tap-icon', html: icon }) : emoji || '🥁', h('small', {}, label), kbd && h('span', { class: 'kbd', 'aria-hidden': 'true' }, kbd));
  let byKey = -1000;
  const hit = () => { onHit(); animate(el, 'hit'); }; // le son d'abord
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!e.button) hit(); });
  // Clavier (Entrée) et lecteurs d'écran : un clic sans doigt ni souris.
  el.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - byKey > 600) hit(); });
  return { el, hit, ready: (on) => el.classList.toggle('ready', on), key(e) { if (e.repeat) return; byKey = performance.now(); hit(); } };
}

/**
 * Deux boutons pour un rythme à deux sons : le grand frappe fort, le petit léger.
 * À la souris, le clic droit frappe léger sans avoir à viser.
 * @param {{icon?:string, emoji?:string, labels?:[string, string], onHit:(kind:'fort'|'leger') => void}} options
 */
export function tapPair({ icon, emoji, labels = ['Fort', 'Léger'], onHit }) {
  const [strong, light] = [['fort', 'F'], ['leger', 'J']].map(([kind, kbd], i) => tapPad({ icon, emoji, label: labels[i], cls: kind, kbd, onHit: () => onHit(kind) }));
  const el = h('div', { class: 'tap-paire' }, strong.el, light.el);
  el.addEventListener('pointerdown', (e) => { if (e.button === 2) light.hit(); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  return { el, ready(on) { strong.ready(on); light.ready(on); }, strong: strong.key, light: light.key };
}

/** Les ronds d'un rythme à un seul son, avec un peu d'air entre les groupes. */
export const beatCells = (steps, group) => steps.map((s, i) => h('span', { class: `beat${s ? ' on' : ''}${s?.strong ? ' strong' : ''}${i % group === 0 ? ' debut' : ''}` }));

// ---------- Mémoire de rythme ----------
/**
 * Écouter un rythme, puis le retaper de mémoire, à sa vitesse : pas de tambour, c'est le premier coup qui donne le départ.
 * Même usage que phraseGame (adventures/challenges.js) : start, replay, again, stop.
 * @param {{
 *   later: Function, unit: number, coarse?: number,      durée d'une croche ; 2 si le rythme n'a que des noires (on juge plus large)
 *   sound: (note:object, delay:number) => void, tick: (delay:number) => void, ready: (on:boolean) => void,
 *   onRight: () => void, onWrong: (advice:string) => void,
 * }} options   une note : { at, len, bar }, en croches
 */
export function rhythmRecall({ later, unit, coarse = 1, sound, tick, ready, onRight, onWrong }) {
  const LEAD = 4; // deux temps pour prendre la pulsation
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const trail = h('div', { class: 'echo-trail', 'aria-hidden': 'true' });
  const grid = h('div', { class: 'rythme-cases' });
  const line = tapLine();
  const answer = h('div', { class: 'rythme cachee', 'aria-hidden': 'true' }, grid, line.el);
  let notes = [];
  let taps = [];
  let listening = false;
  let won = false;
  let timers = [];
  let end = 0;
  const plan = (fn, seconds) => { const t = later(fn, seconds * 1000); timers.push(t); return t; };

  function drawTrail() {
    trail.replaceChildren(...notes.flatMap((n, i) => [
      i && n.bar !== notes[i - 1].bar ? h('i', { class: 'barre' }) : null,
      h('span', { class: i < taps.length ? 'on' : '', style: '--c:var(--tap)' }),
    ]).filter(Boolean));
    trail.classList.toggle('longue', notes.length > 14);
  }
  /** Montre la réponse : une ou deux mesures, là où ça s'est passé, avec les coups de l'enfant en dessous. */
  let shown = 0;
  function show(result) {
    const bars = notes.at(-1).bar + 1;
    const where = notes[Math.min(result.wrong[0] ?? Math.min(taps.length, notes.length - 1), notes.length - 1)].bar;
    shown = Math.max(0, Math.min(where, bars - 2));
    const count = Math.min(2, bars) * 8;
    const from = shown * 8;
    grid.style.setProperty('--n', count);
    const steps = Array.from({ length: count }, (_, i) => (notes.some((n) => n.at === from + i) ? { strong: true } : null));
    grid.replaceChildren(...beatCells(steps, 2));
    line.draw(count, notes.filter((n) => n.at >= from && n.at < from + count).map((n) => ({ x: n.at - from })));
    result.places.forEach((x, k) => { if (x >= from - 0.5 && x < from + count - 0.5) line.mark(x - from, k >= notes.length ? 'trop' : result.wrong.includes(k) ? 'presque' : 'juste'); });
    answer.classList.remove('cachee');
  }
  function stop() {
    timers.splice(0).forEach(clearTimeout);
    listening = false;
  }
  function play(help = false) {
    stopMusic();
    stop();
    taps = [];
    drawTrail();
    ready(false);
    if (!help) answer.classList.add('cachee');
    status.textContent = 'Écoute bien…';
    const step = unit * (help ? 1.2 : 1);
    const last = notes.at(-1);
    const total = Math.ceil((last.at + last.len) / 2) * 2;
    for (let i = 0; i < LEAD + total; i += 2) tick(0.15 + i * step);
    for (const n of notes) sound(n, 0.15 + (LEAD + n.at) * step);
    if (help) {
      const cells = [...grid.children];
      cells.forEach((c, i) => plan(() => cells.forEach((x, k) => x.classList.toggle('now', k === i)), 0.18 + (LEAD + shown * 8 + i) * step));
      plan(() => cells.forEach((x) => x.classList.remove('now')), 0.18 + (LEAD + shown * 8 + cells.length) * step);
    }
    plan(() => { listening = true; ready(true); status.textContent = fr('À toi, de mémoire !'); }, 0.15 + (LEAD + total) * step);
  }
  function finish() {
    listening = false;
    ready(false);
    const r = judgeFree(notes.map((n) => n.at / coarse), taps, unit * coarse);
    r.places = r.places.map((x) => x * coarse);
    if (r.ok) { won = true; status.textContent = '✨'; answer.classList.add('cachee'); onRight(); return; }
    status.textContent = 'On réécoute…';
    show(r);
    const missing = notes.length - taps.length;
    const i = r.wrong[0];
    onWrong(r.why === 'moins' ? (missing > 1 ? `Il manquait ${missing} coups.` : 'Il manquait un coup.')
      : r.why === 'plus' ? (missing < -1 ? `Il y avait ${-missing} coups de trop.` : 'Il y avait un coup de trop.')
        : r.why === 'vite' ? 'Doucement, c’était beaucoup plus tranquille !'
          : r.why === 'lent' ? 'Un peu plus vite, comme dans l’exemple !'
            : r.places[i] < notes[i].at ? 'Un coup est venu trop tôt : il y avait un temps à attendre.' : 'Un coup est venu trop tard : il suivait de tout près.');
  }
  return {
    status, trail, answer, stop,
    start(next) { notes = next; won = false; play(); },
    replay(help = false) { if (!won && notes.length) play(help); },
    again(help, ms) { plan(() => play(help), ms / 1000); },
    hit() {
      if (!listening) return;
      taps.push(heardAt(gesture().at));
      drawTrail();
      clearTimeout(end);
      const gaps = notes.slice(1).map((n, i) => n.at - notes[i].at);
      // Tous les coups y sont : un petit instant pour voir s'il en vient d'autres. Sinon, on attend un long silence.
      end = plan(finish, taps.length >= notes.length ? 0.45 : Math.max(1.4, Math.max(...gaps, 0) * unit * 2.2));
    },
  };
}
