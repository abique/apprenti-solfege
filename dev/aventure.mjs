// Vérifie une aventure dans un vrai navigateur, sans rien installer (Node ≥ 22 et Chrome ou Chromium).
//   node dev/aventure.mjs photos <id> [dossier]          planches d'images : carte, décors, personnages, chaque étape
//   node dev/aventure.mjs jouer  <id> [étape] [niveau]   un robot joue les défis (avec des erreurs) et note les problèmes
//   node dev/aventure.mjs sons   <id> [instrument…]      justesse et volume de chaque instrument du kit, à côté du piano
//   node dev/aventure.mjs ambiances <id> [secondes] [dossier]   écoute l'ambiance de chaque étape : volume, aigus, sifflements ;
//                                                        avec un dossier : un spectrogramme et un fichier .wav par étape
//   node dev/aventure.mjs rythme  [jeu|tout] [niveau]   le robot joue les jeux de rythme
//   node dev/aventure.mjs memoire [niveau|tout] [note|mesure] [tours]   le robot joue à la mémoire musicale
//   node dev/aventure.mjs latence                      du geste au son dans chaque jeu de rythme, régularité, image et son
//   node dev/aventure.mjs tour    photos|jouer|sons [dossier|étage…]   la tour du savoir : planches de tous ses écrans, le robot la termine,
//                                                        ou le volume de chaque extrait et de chaque voix (rendu hors ligne, plus vite que le temps réel)
//   node dev/aventure.mjs page   <route> <fichier.png> [LxH] [script.js]   une page, après un script facultatif
// Chrome est lancé à part, avec un profil vide et temporaire, et l'appli est servie depuis ce dossier.
// Le robot sait jouer les défis de challenges.js ; un défi inédit a le sien dans dev/robots/<type>.js (voir plus bas).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const CHROMES = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [command, ...args] = process.argv.slice(2);

const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html';
  try {
    const body = readFileSync(join(ROOT, path));
    res.writeHead(200, { 'content-type': `${TYPES[extname(path)] || 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const exe = CHROMES.find((c) => c && existsSync(c));
if (!exe) { console.error('Chrome introuvable : indiquer son chemin dans la variable CHROME.'); process.exit(1); }
const profileDir = mkdtempSync(join(tmpdir(), 'solfege-chrome-'));
const chrome = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profileDir}`, '--no-first-run', '--mute-audio', '--hide-scrollbars',
  '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'],
{ stdio: ['ignore', 'ignore', 'pipe'] });
let closed = false;
async function close() {
  if (closed) return;
  closed = true;
  chrome.kill();
  server.close();
  await sleep(400);
  rmSync(profileDir, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 });
}
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => close().then(() => process.exit(1)));

// ---------- Protocole de Chrome ----------
const wsUrl = await new Promise((ok, ko) => {
  let log = '';
  chrome.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
  setTimeout(() => ko(new Error(`Chrome ne répond pas : ${log}`)), 20000).unref();
});
const ws = new WebSocket(wsUrl);
await new Promise((r) => { ws.onopen = r; });
let lastId = 0;
const waiting = new Map();
const listeners = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); } else listeners.get(m.sessionId)?.(m);
};
const send = (method, params = {}, sessionId) => new Promise((ok, ko) => {
  const id = ++lastId;
  waiting.set(id, (m) => (m.error ? ko(new Error(`${method} : ${m.error.message}`)) : ok(m.result)));
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

/** Un onglet dans son propre contexte : sauvegardes séparées, donc plusieurs étapes jouées en même temps. */
async function tab({ width = 1100, height = 860, mobile = false } = {}) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  const problems = [];
  listeners.set(s, ({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') problems.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(params.type)) problems.push(params.args.map((a) => a.value ?? a.description).join(' '));
    if (method === 'Network.responseReceived' && params.response.status >= 400 && params.response.url.startsWith(BASE)) problems.push(`${params.response.status} ${params.response.url}`);
  });
  await Promise.all([send('Page.enable', {}, s), send('Runtime.enable', {}, s), send('Network.enable', {}, s)]);
  const t = {
    problems,
    size: (w, h, m = false) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: m }, s),
    async run(code) {
      const r = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true }, s);
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async shot() { return (await send('Page.captureScreenshot', { format: 'png' }, s)).data; },
    async open(url) { await send('Page.navigate', { url }, s); await sleep(700); },
    close: () => send('Target.disposeBrowserContext', { browserContextId }),
  };
  await t.size(width, height, mobile);
  return t;
}

// ---------- Aides dans la page (objet global T) ----------
const HELPERS = `
  const [store, avatars, advs, instruments, audio] = await Promise.all(['js/storage.js','js/avatars.js','js/adventures/index.js','js/instruments.js','js/audio.js'].map((f) => import(new URL(f, document.baseURI).href)));
  const T = window.T = {
    ...store, ...avatars, ...advs, ...instruments, ...audio, played: [],
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    text: (el) => (el?.textContent || '').replace(/\\u00a0/g, ' '),
    all: (q) => [...document.querySelectorAll(q)],
    btn: (label) => T.all('#app button').find((b) => T.text(b).includes(label)),
    status: () => T.text(document.querySelector('.ex-stage .adv-ask')),
    async until(test, ms = 20000) { const end = Date.now() + ms; while (Date.now() < end) { const v = test(); if (v) return v; await T.sleep(30); } throw new Error('attente trop longue : ' + test); },
    async go(hash) { location.hash = hash; await T.sleep(350); },
    /** Joueur de test : étapes déjà réussies, compagnon et tenue. */
    player({ done = {}, companion = 'yuzu', accessory = 'none', stage = 1 } = {}) {
      const p = T.makeProfile({ name: 'Test', companion });
      p.companionStage = stage; p.accessory = accessory;
      for (const [id, steps] of Object.entries(done)) p.adventures[id] = { done: steps };
      T.store.add(p);
      return p;
    },
    /** Niveau des défis (0, 1 ou 2) : il vient de l'exercice proche, donc on met l'enfant à ce niveau partout. */
    async level(n) {
      const [{ CATEGORIES }, { getTrack }] = await Promise.all(['js/exercises/index.js', 'js/adaptive.js'].map((f) => import(new URL(f, document.baseURI).href)));
      for (const c of CATEGORIES) getTrack(T.store.profile, c.id).level = Math.min(c.levels.length - 1, Math.ceil((n * c.levels.length) / 3));
    },
    /** Une vraie touche du clavier, repérée par sa place : 'KeyF', 'KeyJ', 'Space'… */
    key: (code) => { const o = { code, key: code === 'Space' ? ' ' : code.replace(/^(Key|Digit)/, '').toLowerCase(), bubbles: true, cancelable: true }; const el = document.activeElement || document.body; el.dispatchEvent(new KeyboardEvent('keydown', o)); el.dispatchEvent(new KeyboardEvent('keyup', o)); },
    hitOn: (el) => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })),
    /**
     * Joue un jeu de rythme en boucle (js/rhythmLoop.js), une case allumée après l'autre, jusqu'à la fin du défi.
     * Premier tour : rien. Deuxième : un coup sur chaque case (il doit être refusé). Ensuite : le bon rythme.
     *   tap(case, rang, tour) : le coup à jouer ; alone : tours sans tambour, où la lumière s'éteint aussi ;
     *   ear : instrument de l'exemple, quand les cases ne disent rien : le robot retient ce qu'il a entendu.
     */
    async follow(cells, tap, { alone = 0, ear = null } = {}) {
      let turns = 0, last = -1, start = 0, beat = 0, known = null, all = [];
      const filled = (c) => ['on', 'plein', 'grand', 'don', 'ka'].some((x) => c.classList.contains(x));
      const wanted = (i) => (ear ? known?.has(i) : filled(all[i]));
      while (document.querySelector('.dots')) {
        const before = all[0];
        all = T.all(cells);
        if (all[0] !== before) { last = -1; start = 0; known = null; }
        const i = all.findIndex((c) => c.classList.contains('now'));
        if (i >= 0 && i !== last) {
          const now = performance.now();
          if (i > last && start) beat = (now - start) / i;
          const mine = document.querySelector('.ready, .pret') && !/Prépare|On compte/.test(T.status());
          if (i === 0) {
            if (ear && start && !known) known = new Set(T.played.filter((n) => n.name === ear && !n.quiet && n.at > start - 180 && n.at < now - 180).map((n) => Math.round((n.at + 75 - start) / beat)));
            start = now;
            if (mine) turns++;
            // Sans tambour ni lumière, il compte dans sa tête.
            if (mine && turns > 2) for (let k = all.length; k < all.length * (1 + alone); k++) if (wanted(k % all.length)) setTimeout(() => { if (T.status().includes('Chut')) tap(all[k % all.length], k % all.length, turns); }, k * beat);
          }
          if (mine && (turns === 2 || (turns > 2 && wanted(i)))) tap(all[i], i, turns);
          last = i;
        }
        await T.sleep(8);
      }
    },
    async phase(adv, step, i) {
      await T.go('#/adventure/' + adv); await T.go('#/adventure/' + adv + '/' + step);
      await T.until(() => document.querySelector('.adv-step'));
      if (i > 0) { while (T.btn('Continuer')) { T.btn('Continuer').click(); await T.sleep(20); } T.btn('Découvrir')?.click(); await T.sleep(120); }
      if (i > 1) { (await T.until(() => T.btn('Relever'))).click(); await T.sleep(200); }
    },
  };
  // Tout ce qui est joué passe ici : le robot « entend » les phrases (quiet : les notes des pads et les petits bruits).
  for (const [name, play] of Object.entries(T.INSTRUMENTS)) T.INSTRUMENTS[name] = (midi, o = {}) => { T.played.push({ name, midi, quiet: !!o.quiet, at: performance.now() + (o.delay || 0) * 1000 }); return play(midi, o); };
`;
const ready = async (options) => { const t = await tab(options); await t.open(BASE); await t.run(HELPERS); return t; };

// ---------- Robots : un par type de défi ----------
// Un robot est une fonction (T, spec, level) => Promise, écrite dans la page ; il doit aussi se tromper au moins une fois.
const ROBOTS = {
  async quiz(T) {
    while (document.querySelector('.dots')) {
      const good = document.querySelector('.answer.good');
      const b = T.all('.answer').find((x) => !x.disabled);
      if (!good && b) b.click();
      await T.sleep(120);
    }
  },
  async exercise(T) {
    while (document.querySelector('.dots')) {
      const next = T.btn('Question suivante') || T.btn('Continuer');
      const b = T.all('.ex-answers .answer, .pad').filter((x) => !x.disabled);
      if (next) next.click(); else if (b.length) b[Math.floor(Math.random() * b.length)].click();
      await T.sleep(250);
    }
  },
  async echo(T, spec, level) {
    const midis = spec.pads[level];
    let failed = 0;
    while (document.querySelector('.dots')) {
      T.played.length = 0;
      await T.until(() => T.status().startsWith('À toi') || !document.querySelector('.dots'), 30000);
      const phrase = T.played.filter((n) => !n.quiet && n.name === spec.instrument).map((n) => n.midi);
      if (!phrase.length) { await T.sleep(100); continue; }
      const pads = T.all('.pad');
      if (failed < 2) { failed++; pads[(midis.indexOf(phrase[0]) + 1) % pads.length].click(); } else for (const m of phrase) { pads[midis.indexOf(m)].click(); await T.sleep(50); }
      await T.sleep(300);
    }
  },
  async signs(T, spec, level) {
    let failed = 0;
    const code = Object.fromEntries(spec.signs.map((s) => [s.name, s.midi]));
    const midis = spec.signs.slice(0, spec.count[level]).map((s) => s.midi).sort((a, b) => a - b);
    let last = null;
    while (document.querySelector('.dots')) {
      const line = T.all('.sign-line .sign');
      if (!line.length || line[0] === last) { await T.sleep(100); continue; }
      last = line[0];
      const notes = line.map((s) => code[s.title]);
      if (failed < 3) { failed++; T.all('.pad')[(midis.indexOf(notes[0]) + 1) % midis.length].click(); await T.sleep(80); }
      for (const m of notes) { T.all('.pad')[midis.indexOf(m)].click(); await T.sleep(50); }
    }
  },
  async rhythm(T, spec, level) {
    // Un tour au doigt, le suivant au clavier. Deux sons : au quatrième tour, tout est joué fort (le rythme suffit).
    const light = document.querySelector('.tap-pad.leger');
    const strong = document.querySelector('.tap-pad');
    await T.follow('.beat', (c, i, turn) => {
      const soft = light && turn !== 4 && !c.classList.contains('strong');
      if (turn % 2) T.key(soft ? 'KeyJ' : turn % 4 === 1 ? 'Space' : 'KeyF'); else T.hitOn(soft ? light : strong);
    }, { alone: spec.ghost?.[level] || 0, ear: spec.ear ? spec.instrument : null });
  },
  async compose(T, spec) {
    const pick = (c) => T.all('.answer').find((b) => T.text(b).includes(c.name)).click();
    const shape = spec.shape || Array.from({ length: spec.slots }, (_, i) => i);
    const last = shape.at(-1);
    const home = spec.cards.filter((c) => c.home), away = spec.cards.filter((c) => !c.home);
    for (const end of [away[0], home[0]]) {
      T.all('.slot.full:not(.repeat)').forEach((s) => s.click());
      for (let i = 0; i < spec.slots; i++) { pick(i === last ? end : (end === home[0] ? home : away)[(i + 1) % 2]); await T.sleep(60); }
      const bubble = document.querySelector('.bubble');
      const before = bubble.textContent;
      T.all('.btn.big.good').at(-1).click();
      await T.until(() => bubble.textContent !== before, 90000);
    }
    await T.until(() => !T.btn(spec.doneLabel.replace(/\\u00a0/g, ' ')).hidden, 5000);
    T.btn(spec.doneLabel).click();
  },
};

const catalogue = async () => { const t = await ready(); const list = await t.run('return T.ADVENTURES.map((a) => ({ id: a.id, title: a.title, steps: a.steps.map((s) => ({ id: s.id, name: s.name, type: s.challenge.type })) }));'); await t.close(); return list; };
async function find(id) {
  const adv = (await catalogue()).find((a) => a.id === id);
  if (!adv) throw new Error(`Aventure inconnue ou en préparation : ${id}`);
  return adv;
}

// ---------- Commandes ----------
/** Assemble des images [nom, données, largeur] en une planche de 1500 px. */
async function sheet(images, file) {
  const t = await tab({ width: 1500, height: 400 });
  await t.run(`document.body.style.cssText = 'margin:0;background:#fff;font:600 13px sans-serif'; document.body.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;align-items:flex-start"></div>';`);
  for (const [name, data, w] of images) await t.run(`const f = document.createElement('div'); f.style.width = '${w}px'; f.innerHTML = ${JSON.stringify(`<div>${name}</div>`)}; const i = new Image(); i.style.width = '100%'; i.src = 'data:image/png;base64,${data}'; f.append(i); document.body.firstChild.append(f); await i.decode();`);
  await t.size(1500, await t.run('return document.documentElement.scrollHeight;'));
  await sleep(100);
  writeFileSync(file, Buffer.from(await t.shot(), 'base64'));
  await t.close();
  console.log(file);
}

const commands = {
  async photos(id, out = join(tmpdir(), `aventure-${id}`)) {
    const adv = await find(id);
    const all = JSON.stringify({ [id]: adv.steps.map((s) => s.id) });
    mkdirSync(out, { recursive: true });
    const jobs = [];
    // Dessins : décors avec leur personnage, souvenirs, tenue sur les douze compagnons.
    jobs.push((async () => {
      const t = await ready({ width: 1180, height: 900 });
      const draw = async (html, file) => {
        await t.size(1180, 900);
        await t.run(`T.player(); document.getElementById('app').innerHTML = ${html}; window.scrollTo(0, 0);`);
        await t.size(1180, Math.max(300, await t.run(`return Math.ceil(document.getElementById('app').firstElementChild.getBoundingClientRect().bottom + 12);`)));
        await sleep(150);
        writeFileSync(join(out, file), Buffer.from(await t.shot(), 'base64'));
        console.log(join(out, file));
      };
      const a = `T.ADVENTURE_BY_ID['${id}']`;
      await draw(`'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + ${a}.steps.map((s) => '<div class="adv-scene" style="height:260px"><div class="adv-scene-art">' + s.scene + '</div><div class="adv-actor friend">' + T.creatureSVG('yuzu', { mood: 'happy' }) + '</div><div class="adv-actor who">' + T.creatureSVG(s.who.creature, { size: '100%' }) + '</div></div>').join('') + '</div>'`, 'decors.png');
      await draw(`'<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;background:#fff;padding:8px">' + ${a}.steps.map((s) => '<div>' + s.souvenir.icon + '</div>').join('') + '<div style="background:' + ${a}.color + ';color:#fff;border-radius:20px">' + ${a}.icon + '</div>' + ${a}.steps.map((s) => '<div>' + T.creatureSVG(s.who.creature, { mood: 'sad', size: '100%' }) + '</div>').join('') + '<div></div>' + T.CREATURES.map((c, i) => '<div>' + T.creatureSVG(c.id, { accessory: ${a}.reward.accessory, mood: i % 2 ? 'happy' : 'idle', size: '100%', stage: i % 4 }) + '</div>').join('') + '</div>'`, 'dessins.png');
      await t.close();
    })());
    // Carte au départ, en route et à l'arrivée, sur ordinateur, tablette et téléphone.
    jobs.push((async () => {
      const shots = await Promise.all([['départ', 0, 1100, 860], ['arrivée', 99, 1100, 860], ['en route', 3, 800, 1100], ['téléphone', 1, 375, 812]].map(async ([name, n, w, h]) => {
        const t = await ready({ width: w, height: h, mobile: w < 500 });
        await t.run(`T.player({ done: { ${id}: ${JSON.stringify(adv.steps.slice(0, n).map((s) => s.id))} } }); await T.go('#/adventure/${id}'); await T.sleep(900);`);
        const img = await t.shot();
        await t.close();
        return [name, img, { 1100: 734, 800: 480, 375: 300 }[w]];
      }));
      await sheet(shots, join(out, 'carte.png'));
    })());
    // Chaque étape : rencontre, découverte, défi, sur ordinateur et téléphone.
    for (const [k, step] of adv.steps.entries()) jobs.push((async () => {
      const shots = await Promise.all([[1100, 860], [375, 812]].map(async ([w, h]) => {
        const t = await ready({ width: w, height: h, mobile: w < 500 });
        await t.run(`T.player({ done: ${all} });`);
        const imgs = [];
        for (const [i, lvl] of [[0, 0], [1, 0], [2, 0], ...(w < 500 ? [[2, 2]] : [])]) {
          await t.size(w, h, w < 500);
          await t.run(`await T.level(${lvl}); await T.phase('${id}', '${step.id}', ${i}); await T.sleep(${i === 2 ? 1200 : 500}); window.scrollTo(0, 0);`);
          const over = await t.run('return document.documentElement.scrollWidth - innerWidth;');
          if (over > 0) console.log(`⚠️ ${step.id} : la page dépasse de ${over} px en largeur (${w} px, phase ${i})`);
          if (i === 1 || w < 500) await t.size(w, Math.min(2200, Math.max(h, await t.run('return document.documentElement.scrollHeight;'))), w < 500);
          imgs.push([`${w} px · ${['rencontre', 'découverte', 'défi'][i]}${lvl ? ', niveau 2' : ''}`, await t.shot(), w < 500 ? 236 : i === 2 ? 500 : 734]);
        }
        if (t.problems.length) console.log(`⚠️ ${step.id} :`, [...new Set(t.problems)].join('\n'));
        await t.close();
        return imgs;
      }));
      await sheet(shots.flat(), join(out, `etape-${k + 1}-${step.id}.png`));
    })());
    await Promise.all(jobs);
  },

  async jouer(id, only, level = '') {
    const adv = await find(id);
    const steps = adv.steps.filter((s) => !only || only === 'tout' || s.id === only);
    const levels = level === '' ? [0, 2] : [Number(level)];
    let bad = 0;
    await Promise.all(steps.flatMap((step) => levels.map(async (lvl) => {
      const t = await ready();
      const own = join(ROOT, 'dev/robots', `${step.type}.js`);
      const robot = ROBOTS[step.type] ? `{ ${ROBOTS[step.type].toString()} }.${step.type}` : existsSync(own) ? null : undefined;
      const t0 = Date.now();
      let r;
      try {
        if (robot === undefined) throw new Error(`pas de robot pour « ${step.type} » : écrire dev/robots/${step.type}.js (export default async (T, spec, level) => …)`);
        // Le niveau du défi vient de l'exercice proche : on met l'enfant à ce niveau partout.
        r = await t.run(`
          T.player({ done: { ${id}: ${JSON.stringify(adv.steps.slice(0, adv.steps.indexOf(step)).map((s) => s.id))} } });
          await T.level(${lvl});
          const adv = T.ADVENTURE_BY_ID['${id}'], step = adv.steps.find((s) => s.id === '${step.id}');
          await T.phase('${id}', '${step.id}', 2);
          const says = []; new MutationObserver(() => says.push(T.text(document.querySelector('.bubble')))).observe(document.querySelector('.bubble'), { childList: true });
          const robot = ${robot ? `({ ${ROBOTS[step.type].toString()} }).${step.type}` : `(await import(new URL('dev/robots/${step.type}.js', document.baseURI).href)).default`};
          let stop; const late = new Promise((_, ko) => { stop = setTimeout(() => ko(new Error('défi pas terminé après 150 s ; bulle : ' + says.at(-1))), 150000); });
          await Promise.race([robot(T, step.challenge, ${lvl}), late]); clearTimeout(stop);
          await T.until(() => document.querySelector('.adv-award'), 8000);
          return { title: T.text(document.querySelector('.adv-award h2')), says: [...new Set(says)].slice(0, 8) };`);
      } catch (e) { r = { error: e.message.split('\n')[0] }; }
      const problems = [...new Set(t.problems)];
      if (r.error || problems.length) bad++;
      console.log(`${r.error || problems.length ? '✖' : '✔'} ${step.id} (${step.type}, niveau ${lvl}) en ${((Date.now() - t0) / 1000).toFixed(0)} s : ${r.error || r.title}${r.says ? `\n    ${r.says.join(' · ')}` : ''}${problems.length ? `\n    ⚠️ ${problems.join('\n    ')}` : ''}`);
      await t.close();
    })));
    if (bad) process.exitCode = 1;
  },

  async sons(id, ...names) {
    const t = await tab();
    await t.open(BASE);
    // On écoute la sortie de l'appli, après le compresseur.
    const rows = await t.run(`
      const R = { chunks: [], on: false };
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (d, ...a) {
        const r = connect.call(this, d, ...a);
        if (d === this.context.destination && !R.tap) { const c = R.c = this.context; R.tap = c.createScriptProcessor(4096, 1, 1); R.tap.onaudioprocess = (e) => { if (R.on) R.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); }; connect.call(this, R.tap); const g = c.createGain(); g.gain.value = 0; connect.call(R.tap, g); connect.call(g, c.destination); }
        return r;
      };
      const [A, I, Adv] = await Promise.all(['js/audio.js', 'js/instruments.js', 'js/adventures/index.js'].map((f) => import(new URL(f, document.baseURI).href)));
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const kitFile = await fetch('js/adventures/kits/${id}.js'); const src = kitFile.ok ? await kitFile.text() : '';
      const base = ['piano', 'harpe', 'tambour'];
      const kit = Object.keys(I.INSTRUMENTS).filter((n) => !base.includes(n) && new RegExp('\\\\b' + n + '\\\\b').test(src));
      const wanted = ${JSON.stringify(names)}.length ? ${JSON.stringify(names)} : [...base, ...kit];
      A.getCtx(); await sleep(400);
      const rec = async (fn, ms) => { A.stopMusic(); await sleep(250); R.chunks = []; R.on = true; fn(); await sleep(ms); R.on = false; const x = new Float32Array(R.chunks.reduce((s, c) => s + c.length, 0)); let o = 0; for (const c of R.chunks) { x.set(c, o); o += c.length; } return x; };
      const db = (v) => +(20 * Math.log10(v + 1e-9)).toFixed(1);
      const rms = (x) => { const w = Math.round(R.c.sampleRate * 0.1); let best = 0; for (let i = 0; i + w < x.length; i += w >> 1) { let s = 0; for (let k = 0; k < w; k++) s += x[i + k] ** 2; best = Math.max(best, Math.sqrt(s / w)); } return db(best); };
      const cents = (x, f) => { const sr = R.c.sampleRate; let st = 0; while (st < x.length && Math.abs(x[st]) < 0.01) st++; st += Math.round(sr * 0.15); const N = 8192, m = 8, p = sr / f; const ac = (l) => { let s = 0, a = 0, b = 0; for (let i = 0; i < N; i++) { const u = x[st + i] || 0, v = x[st + i + l] || 0; s += u * v; a += u * u; b += v * v; } return s / Math.sqrt(a * b + 1e-12); }; let best = [-2, 0]; for (let l = Math.floor(p * m * 0.95); l <= Math.ceil(p * m * 1.05); l++) { const v = ac(l); if (v > best[0]) best = [v, l]; } return [Math.round(1200 * Math.log2(sr * m / best[1] / f)), +best[0].toFixed(2)]; };
      const out = [];
      for (const n of wanted) for (const m of [45, 60, 67, 74]) {
        const x = await rec(() => I.playInstrument(n, m, { dur: 0.9, vel: 0.8 }), 1100);
        const [c, sure] = cents(x, 440 * 2 ** ((m - 69) / 12));
        out.push({ instrument: n, midi: m, volume_dB: rms(x), pointe_dB: db(x.reduce((a, v) => Math.max(a, Math.abs(v)), 0)), ecart_cents: sure > 0.8 ? c : '(pas de hauteur nette)' });
      }
      return out;`);
    console.table(rows);
    console.log('Repères : volume entre -20 et -11 dB comme le piano et la harpe ; écart de moins de 8 cents pour un instrument mélodique ; pointe sous -1 dB.');
    if (t.problems.length) console.log('⚠️', [...new Set(t.problems)].join('\n'));
  },

  async ambiances(id, seconds = '30', out = '') {
    const adv = await find(id);
    if (out) mkdirSync(out, { recursive: true });
    const rows = await Promise.all(adv.steps.map(async (step) => {
      const t = await ready();
      const r = await t.run(`
        const R = { chunks: [], on: false };
        const connect = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function (d, ...a) {
          const r = connect.call(this, d, ...a);
          if (d === this.context.destination && !R.tap) { const c = R.c = this.context; R.tap = c.createScriptProcessor(4096, 1, 1); R.tap.onaudioprocess = (e) => { if (R.on) R.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); }; connect.call(this, R.tap); const g = c.createGain(); g.gain.value = 0; connect.call(R.tap, g); connect.call(g, c.destination); }
          return r;
        };
        T.player({ done: { ${id}: ${JSON.stringify(adv.steps.slice(0, adv.steps.indexOf(step)).map((s) => s.id))} } });
        await T.phase('${id}', '${step.id}', 0);
        R.on = true; await T.sleep(${Number(seconds) * 1000}); R.on = false;
        const sr = R.c.sampleRate, x = new Float32Array(R.chunks.reduce((s, c) => s + c.length, 0)); { let o = 0; for (const c of R.chunks) { x.set(c, o); o += c.length; } }
        // Transformée de Fourier par tranches de 2048 échantillons.
        const N = 2048, hop = 1024, win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
        const fft = (re, im) => { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } } for (let l = 2; l <= N; l <<= 1) { const a = -2 * Math.PI / l; for (let i = 0; i < N; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + l / 2; const r = re[q] * c - im[q] * s, m = re[q] * s + im[q] * c; re[q] = re[p] - r; im[q] = im[p] - m; re[p] += r; im[p] += m; } } };
        const frames = [];
        for (let i = 0; i + N <= x.length; i += hop) { const re = new Float32Array(N), im = new Float32Array(N); for (let k = 0; k < N; k++) re[k] = x[i + k] * win[k]; fft(re, im); frames.push(Float32Array.from({ length: N / 2 }, (_, k) => (re[k] ** 2 + im[k] ** 2) / (N * N * 0.094))); }
        const db = (p) => Math.round(100 * Math.log10(p + 1e-12)) / 10;
        const bin = (hz) => Math.round((hz * N) / sr), band = (f, a, b) => { let s = 0; for (let k = bin(a); k < Math.min(N / 2, bin(b)); k++) s += f[k]; return s * 0.5; };
        const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
        const high = frames.map((f) => band(f, 1800, 12000));
        const med = [...high].sort((a, b) => a - b)[high.length >> 1];
        // Un sifflement : les aigus dépassent nettement le fond, après au moins 0,3 s de calme.
        let calls = 0, quiet = 99; for (const v of high) { if (v > Math.max(med * 8, 1e-8)) { if (quiet > 13) calls++; quiet = 0; } else quiet++; }
        const total = mean(frames.map((f) => band(f, 40, 12000)));
        const per = frames.map((f) => band(f, 40, 12000)).sort((a, b) => a - b);
        let png = '', wav = '';
        if (${Boolean(out)}) {
          const W = 1100, H = 300, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const im = g.createImageData(W, H);
          for (let px = 0; px < W; px++) { const f = frames[Math.floor((px / W) * frames.length)]; for (let y = 0; y < H; y++) { const hz = 60 * (8000 / 60) ** (1 - y / H), hz2 = 60 * (8000 / 60) ** (1 - (y - 1) / H); let p = 0; for (let k = bin(hz); k <= Math.max(bin(hz), bin(hz2) - 1); k++) p = Math.max(p, f[k]); const v = Math.max(0, Math.min(1, (db(p) + 100) / 55)); const o = 4 * (y * W + px); im.data[o] = 255 * Math.min(1, v * 1.6); im.data[o + 1] = 255 * v ** 2; im.data[o + 2] = 90 + 120 * v * (1 - v) * 2; im.data[o + 3] = 255; } }
          g.putImageData(im, 0, 0); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText('${id} / ${step.id} : ${seconds} s, de 60 à 8000 Hz', 10, 18); for (const hz of [250, 1000, 4000]) { const y = H * (1 - Math.log(hz / 60) / Math.log(8000 / 60)); g.fillText(hz + ' Hz', 4, y); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y, W, 1); g.fillStyle = '#fff'; }
          png = c.toDataURL('image/png').split(',')[1];
          const d = new DataView(new ArrayBuffer(44 + x.length * 2)); const str = (o, s) => [...s].forEach((ch, i) => d.setUint8(o + i, ch.charCodeAt(0))); str(0, 'RIFF'); d.setUint32(4, 36 + x.length * 2, true); str(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); str(36, 'data'); d.setUint32(40, x.length * 2, true); x.forEach((v, i) => d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
          const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) wav += String.fromCharCode(...u.subarray(i, i + 32768)); wav = btoa(wav);
        }
        return { volume: db(total), fort: db(per[Math.floor(per.length * 0.98)]), fond: db(per[Math.floor(per.length * 0.1)]), aigus: db(mean(high)), sifflements: +(calls / (${seconds} / 60)).toFixed(0), png, wav };`);
      if (out) { writeFileSync(join(out, `${step.id}.png`), Buffer.from(r.png, 'base64')); writeFileSync(join(out, `${step.id}.wav`), Buffer.from(r.wav, 'base64')); }
      const problems = [...new Set(t.problems)];
      await t.close();
      return { étape: step.id, 'volume moyen (dB)': r.volume, 'moments forts (dB)': r.fort, 'moments calmes (dB)': r.fond, 'aigus > 1800 Hz (dB)': r.aigus, 'sifflements / min': r.sifflements, problèmes: problems.join(' ; ') || '-' };
    }));
    console.table(rows);
  },

  /** Les jeux de rythme (jeux et rythmes de voyage) : le robot se trompe un peu, puis joue juste, jusqu'aux étoiles. */
  async rythme(gameId = 'tout', levelText = '1') {
    const level = Number(levelText);
    const { ALL_RHYTHM_GAMES } = await import('../js/rhythm.js');
    const games = ALL_RHYTHM_GAMES.filter((g) => gameId === 'tout' || g.id === gameId);
    if (!games.length) throw new Error(`Jeux : ${ALL_RHYTHM_GAMES.map((g) => g.id).join(', ')}`);
    const run = async ({ id, challenge }) => {
      const t = await ready();
      const own = ROBOTS[challenge.type];
      const r = await t.run(`
        const { ALL_RHYTHM_GAMES } = await import(new URL('js/rhythm.js', document.baseURI).href);
        const game = ALL_RHYTHM_GAMES.find((g) => g.id === '${id}');
        T.player({ done: game.step ? { [game.adv.id]: game.adv.steps.map((s) => s.id) } : {} });
        await T.go('#/rhythm/${id}/${level}');
        const start = performance.now();
        const robot = ${own ? `({ ${own.toString()} }).${challenge.type}` : `(await import(new URL('dev/robots/${challenge.type}.js', document.baseURI).href)).default`};
        await Promise.race([robot(T, game.challenge, ${level}), T.sleep(150000)]);
        const over = document.querySelector('.summary');
        return { ok: !!over, seconds: Math.round((performance.now() - start) / 1000), text: over ? T.text(over).slice(0, 90) : T.status() + ' / ' + T.text(document.querySelector('.coups-mot')), saved: JSON.stringify(T.store.profile.rhythm) };`);
      const problems = [...new Set(t.problems)];
      await t.close();
      console.log(`${r.ok && !problems.length ? '✔' : '✖'} ${id} (niveau ${level}) en ${r.seconds} s : ${r.text} ${r.saved} ${problems.join(' ; ')}`);
      if (!r.ok || problems.length) process.exitCode = 1;
    };
    for (let i = 0; i < games.length; i += 3) await Promise.all(games.slice(i, i + 3).map(run)); // trois à la fois : les robots ont besoin d'une horloge régulière
  },

  /** La mémoire musicale : le robot écoute, rejoue `tours` phrases, puis se trompe trois fois. */
  async memoire(levelId = 'tout', step = 'note', tours = '4') {
    const { ALL_MEMORY } = await import('../js/memory.js');
    const levels = ALL_MEMORY.filter((l) => levelId === 'tout' || l.id === levelId);
    if (!levels.length) throw new Error(`Niveaux : ${ALL_MEMORY.map((l) => l.id).join(', ')}`);
    const run = async (level) => {
      const t = await ready();
      const r = await t.run(`
        const { ALL_MEMORY } = await import(new URL('js/memory.js', document.baseURI).href);
        const level = ALL_MEMORY.find((l) => l.id === '${level.id}');
        const p = T.player({ done: level.unlock ? { [level.unlock[0]]: T.ADVENTURE_BY_ID[level.unlock[0]].steps.map((s) => s.id) } : {} });
        p.settings.memoryStep = '${step}';
        const start = performance.now();
        await T.go('#/memory/' + level.id);
        const log = [];
        let wins = 0, wrong = 0;
        while (!document.querySelector('.summary')) {
          T.played.length = 0;
          await T.until(() => T.status().startsWith('À toi') || document.querySelector('.summary'), 60000);
          if (document.querySelector('.summary')) break;
          const heard = T.played.filter((n) => !n.quiet);
          const bad = wins >= ${Number(tours)};
          const zero = heard[0].at, from = performance.now() + 60;
          if (!bad) log.push(heard.length);
          if (level.rhythm) {
            const pad = document.querySelector('.tap-pad');
            // Un enfant un peu plus lent que le modèle ; pour se tromper, il avale un silence.
            for (const [i, n] of heard.entries()) { const at = from + (n.at - zero) * 1.12 * (bad && i ? 0.55 + 0.45 * (i % 2) : 1); await T.sleep(Math.max(0, at - performance.now())); T.hitOn(pad); }
          } else {
            const pads = T.all('.pad');
            if (bad) pads[(level.midis.indexOf(heard[0].midi) + 1) % pads.length].click();
            else for (const n of heard) { pads[level.midis.indexOf(n.midi)].click(); await T.sleep(40); }
          }
          if (bad) wrong++; else wins++;
          await T.sleep(500);
          await T.until(() => !T.status().startsWith('À toi') || document.querySelector('.summary'), 8000);
        }
        return { seconds: Math.round((performance.now() - start) / 1000), log, wrong, name: T.text(document.querySelector('.ex-level')), text: T.text(document.querySelector('.summary')).slice(0, 110), saved: JSON.stringify(T.store.profile.memory) };`);
      const problems = [...new Set(t.problems)];
      await t.close();
      const ok = r.wrong === 3 && r.log.length === Number(tours) && !problems.length;
      console.log(`${ok ? '✔' : '✖'} ${r.name} en ${r.seconds} s, phrases de ${r.log.join(', ')} : ${r.text} ${r.saved} ${problems.join(' ; ')}`);
      if (!ok) process.exitCode = 1;
    };
    for (let i = 0; i < levels.length; i += 4) await Promise.all(levels.slice(i, i + 4).map(run));
  },

  /** Les retards : du geste au son, régularité du tambour, image et son (voir dev/latence.js). */
  async latence() {
    const t = await ready();
    const r = await t.run("return (await import(new URL('dev/latence.js', document.baseURI).href)).default(T);");
    console.log(r.text, r.ok && !t.problems.length ? '\n✔ tout est au point' : `\n✖ à regarder ${[...new Set(t.problems)].join(' ; ')}`);
    if (!r.ok || t.problems.length) process.exitCode = 1;
  },

  /** La tour du savoir. photos : toutes les pages, sur ordinateur et téléphone ; jouer : le robot construit les étages et ouvre la dernière porte. */
  async tour(what = 'jouer', ...rest) {
    const LOAD = "window.R ||= await (await import(new URL('dev/robots/tour.js', document.baseURI).href)).default(T); const { FLOORS, RIDDLES, state, quiz, build, answer, wide } = R;";
    const open = async (w = 1100, h = 860) => { const t = await ready({ width: w, height: h, mobile: w < 500 }); return Object.assign(t, { do: (code) => t.run(LOAD + code) }); };
    const probe = await open();
    const floors = await probe.do('return FLOORS.map((f) => [f.id, f.savoirs.map((s) => s.id)]);');
    await probe.close();
    const report = (name, t) => { const list = [...new Set(t.problems)]; if (list.length) { console.log(`⚠️ ${name} : ${list.join('\n')}`); process.exitCode = 1; } };
    if (what === 'photos') {
      const [out = join(tmpdir(), 'tour'), only] = rest;
      mkdirSync(out, { recursive: true });
      const full = async (t, w, h) => { await t.size(w, Math.min(3600, Math.max(h, await t.run('return document.documentElement.scrollHeight;'))), w < 500); await sleep(120); const img = await t.shot(); await t.size(w, h, w < 500); return img; };
      const views = [['départ', 'build(p, 0);', '#/tower'], ['en route', 'build(p, 6, { gold: 2, extra: 3 });', '#/tower'], ['seize étages', 'build(p, 16, { gold: 5 });', '#/tower'], ['terminée', 'build(p, 16, { gold: 16, riddles: 8, done: true });', '#/tower'],
        ['sommet', 'build(p, 16, { riddles: 3 });', '#/tower/sommet'], ['porte', 'build(p, 16, { riddles: 8 });', '#/tower/sommet/porte'], ['mots', 'build(p, 1);', '#/tower/mots'], ['diplôme', 'build(p, 16, { gold: 7, riddles: 8, done: true });', '#/tower/diplome'], ['visite', 'build(p, 3);', '#/tower/visite/son'], ['menu', 'build(p, 5);', '#/home'],
        ...['serrure', 'chemin', 'cloches', 'gardes', 'portraits', 'pont', 'machine', 'miroir'].map((id) => [id, 'build(p, 16);', `#/tower/sommet/${id}`])];
      const jobs = [];
      if (!only || only === 'vues') for (const [name, code, hash] of views) jobs.push(async () => {
        const shots = [];
        for (const [w, h, show] of [[1100, 860, 700], [375, 812, 260]]) {
          const t = await open(w, h);
          await t.do(`const p = T.player({ stage: 2 }); ${code} await T.go('${hash}'); await T.sleep(900); if (wide() > 0) console.warn('dépasse de ' + wide() + ' px');`);
          shots.push([`${name} · ${w} px`, await full(t, w, h), show]);
          report(`${name} ${w}`, t);
          await t.close();
        }
        await sheet(shots, join(out, `${name}.png`));
      });
      for (const [id, list] of floors) if (!only || only === id) jobs.push(async () => {
        const t = await open(1000, 860);
        const small = await open(375, 812);
        const shots = [];
        for (const x of [t, small]) await x.do('build(T.player(), 2);');
        for (const s of ['', ...list]) {
          for (const [x, w, h, show] of [[t, 1000, 860, 520], [small, 375, 812, 196]]) {
            await x.do(`await T.go('#/tower/${id}${s && `/${s}`}'); document.querySelectorAll('details').forEach((d) => { d.open = true; }); await T.sleep(200); if (wide() > 0) console.warn('${s} dépasse de ' + wide() + ' px');`);
            shots.push([`${s || id} · ${w} px`, await full(x, w, h), show]);
          }
        }
        report(id, t);
        report(`${id} (téléphone)`, small);
        await Promise.all([t.close(), small.close()]);
        await sheet(shots, join(out, `etage-${id}.png`));
      });
      for (let i = 0; i < jobs.length; i += 6) await Promise.all(jobs.slice(i, i + 6).map((j) => j()));
      return;
    }
    if (what === 'sons') {
      // Un onglet par savoir : un rendu court va bien plus vite qu'un long.
      const list = [...floors.flatMap(([id, savoirs]) => savoirs.map((x) => [id, x])), ['sommet', '']].filter(([id]) => !rest.length || rest.includes(id));
      const rows = [];
      const measure = async ([id, savoir]) => {
        const t = await tab();
        await t.open(`${BASE}dev/vide.html`); // une page sans l'appli : le contexte hors ligne doit être là avant elle
        rows.push(...await t.run(`
          const at = (f) => import(new URL('../' + f, document.baseURI).href);
          let off;
          window.AudioContext = function () { return off; };
          const [{ FLOORS }, { RIDDLES, FANFARE }, { playScore, scoreBeats }] = await Promise.all(['js/tower/index.js', 'js/tower/riddles.js', 'js/adventures/score.js'].map(at));
          const list = [];
          const add = (name, score) => { list.push({ name, score }); if (score.parts.length + (score.drone ? 1 : 0) > 1) { for (const p of score.parts) list.push({ name, voice: p.name, score: { ...score, drone: undefined, parts: [p] } }); if (score.drone) list.push({ name, voice: 'bourdon', score: { ...score, parts: [] } }); } };
          if ('${id}' === 'sommet') {
            for (const r of RIDDLES) { const q = typeof r.question === 'function' ? r.question() : r.question; if (q.hear) add(r.id, q.hear); (q.pairs || []).forEach(([n, s]) => add(r.id + ' ' + n, s)); (q.clues || []).forEach((c, i) => c.hear && add(r.id + ' ' + i, c.hear)); }
            add('fanfare', FANFARE);
          } else for (const s of FLOORS.find((f) => f.id === '${id}').savoirs.filter((x) => x.id === '${savoir}')) {
            s.demos.forEach((d) => add(s.id + ' « ' + d.label + ' »', d.score));
            s.qs.forEach((q, i) => { const x = typeof q === 'function' ? q() : q; if (x.hear) add(s.id + ' question ' + (i + 1), x.hear); });
          }
          let end = 0.5;
          for (const x of list) { x.from = end; x.seconds = Math.min(12, scoreBeats(x.score) * (x.score.pulse ?? 0.24)); end += scoreBeats(x.score) * (x.score.pulse ?? 0.24) + 2.5; }
          const sr = 24000;
          off = new OfflineAudioContext(2, Math.ceil(sr * end), sr);
          off.resume = async () => {};
          for (const x of list) playScore(x.score, { delay: x.from });
          const buf = await OfflineAudioContext.prototype.startRendering.call(off);
          const l = buf.getChannelData(0), r = buf.getChannelData(1);
          return list.map((x) => {
            let peak = 0; const w = [];
            const a = Math.floor(x.from * sr), b = Math.floor((x.from + x.seconds + 0.3) * sr), n = Math.floor(sr * 0.4);
            for (let i = a; i < b; i += n) { let e = 0; for (let k = i; k < i + n; k++) { peak = Math.max(peak, Math.abs(l[k]), Math.abs(r[k])); e += (l[k] ** 2 + r[k] ** 2) / 2; } w.push(e / n); }
            w.sort((p, q) => q - p);
            const top = w.slice(0, Math.max(1, Math.ceil(w.length / 3)));
            return { id: '${id}', name: x.name, voice: x.voice || '', peak: +peak.toFixed(2), db: +(10 * Math.log10(top.reduce((p, q) => p + q, 0) / top.length + 1e-12)).toFixed(1) };
          });`));
        t.problems = t.problems.filter((x) => !x.includes('favicon'));
        report(`${id} ${savoir}`, t);
        await t.close();
      };
      const todo = [...list];
      await Promise.all(Array.from({ length: 7 }, async () => { while (todo.length) await measure(todo.pop()); }));
      const whole = rows.filter((x) => !x.voice);
      const middle = whole.map((x) => x.db).sort((a, b) => a - b)[whole.length >> 1];
      console.log(`${whole.length} extraits, volume du milieu ${middle} dB, du plus doux ${Math.min(...whole.map((x) => x.db))} au plus fort ${Math.max(...whole.map((x) => x.db))}, crête la plus haute ${Math.max(...whole.map((x) => x.peak))}`);
      for (const x of whole) {
        if (Math.abs(x.db - middle) > 6 || x.peak > 0.98) console.log(`⚠️ ${x.id} ${x.name} : ${x.db} dB, crête ${x.peak}`);
        const voices = rows.filter((v) => v.voice && v.id === x.id && v.name === x.name);
        const loud = Math.max(...voices.map((v) => v.db));
        for (const v of voices) if (v.db < loud - 14) console.log(`   ${x.id} ${x.name} : « ${v.voice} » est ${(loud - v.db).toFixed(0)} dB sous la voix la plus forte`);
      }
      return;
    }
    // Chaque étage : l'épreuve avec deux erreurs, puis l'épreuve dorée sans erreur ; une fois sur deux sur un téléphone.
    const wanted = floors.filter(([id]) => !rest.length || rest.includes(id));
    let good = 0;
    const play = async ([id, list], k) => {
      const t = await open(...(k % 2 ? [375, 812] : [1100, 860]));
      try {
        const r = await t.do(`
          const p = T.player();
          const first = await quiz('#/tower/${id}/epreuve', [1, 4]);
          const lit = Object.keys(p.tower.lit).length;
          const notes = p.notes;
          const gold = await quiz('#/tower/${id}/epreuve');
          return { first, gold, lit, notes, floors: p.tower.floors, golden: p.tower.gold };`);
        const ok = r.lit === list.length && r.floors[0] === id && r.golden[0] === id && r.first.n === list.length * 2 + 2 && r.notes === list.length + 5 && !t.problems.length;
        console.log(`${ok ? '✔' : '✖'} ${id} : ${r.first.n} questions, puis ${r.gold.n} · ${r.first.title} · ${r.gold.title} ${ok ? '' : JSON.stringify(r)}`);
        if (ok) good++; else process.exitCode = 1;
        report(id, t);
      } catch (e) { console.log(`✖ ${id} : ${e.message}`); report(id, t); process.exitCode = 1; }
      await t.close();
    };
    for (let i = 0; i < wanted.length; i += 6) await Promise.all(wanted.slice(i, i + 6).map((f, k) => play(f, i + k)));
    if (rest.length && !rest.includes('sommet')) return;
    // Le sommet : une erreur puis la bonne réponse à chaque énigme, la porte, la visite, le diplôme, la ronde.
    const t = await open();
    try {
      const r = await t.do(`
        const p = T.player();
        build(p, 16);
        for (const x of RIDDLES) {
          await T.go('#/tower/sommet/' + x.id);
          await T.until(R.host);
          for (let k = 0; k < 3; k++) (await T.until(() => T.btn('indice'))).click();
          await answer(false);
          if (p.tower.riddles.includes(x.id)) throw new Error('résolue sur une erreur : ' + x.id);
          await T.sleep(1800);
          await answer(true);
          await T.until(() => p.tower.riddles.includes(x.id), 4000).catch(() => { throw new Error('pas résolue : ' + x.id + ' · ' + R.say(document.querySelector('.bubble')) + ' · ' + R.say(R.host())); });
          T.btn('Garder cette note').click();
          await T.sleep(200);
        }
        await T.go('#/tower/sommet/porte');
        await answer(false);
        await T.sleep(500);
        await answer(true);
        await T.until(() => document.querySelector('.tour-parents'), 6000);
        T.btn('La porter tout de suite').click();
        T.btn('Commencer la visite').click();
        await T.sleep(300);
        let stops = 0;
        T.btn('Monter au premier étage').click();
        while (T.btn('Donner la réponse')) { T.btn('▶').click(); T.btn('Donner la réponse').click(); stops++; await T.sleep(40); (T.btn('Étage suivant') || T.btn('Arriver en haut')).click(); await T.sleep(60); }
        T.btn('Montrer mon diplôme').click();
        await T.sleep(300);
        const name = R.say(document.querySelector('.diplome h2'));
        const round = await quiz('#/tower/ronde', [2]);
        return { stops, name, round: round.n, hat: p.accessory, done: !!p.tower.done, riddles: p.tower.riddles.length };`);
      const ok = r.stops === floors.length && r.name === 'Test' && r.round === 6 && r.hat === 'tourelle' && r.done && r.riddles === 8 && !t.problems.length;
      console.log(`${ok ? '✔' : '✖'} sommet : ${r.riddles} énigmes, la porte, ${r.stops} étages visités, diplôme de ${r.name}, ronde de ${r.round} questions`);
      if (!ok) { process.exitCode = 1; report('sommet', t); }
    } catch (e) { console.log(`✖ sommet : ${e.message}`); report('sommet', t); process.exitCode = 1; }
    await t.close();
    console.log(`${good}/${wanted.length} étages`);
  },

  async page(route, file, size = '1100x860', script) {
    const [w, h] = size.split('x').map(Number);
    const t = await ready({ width: w, height: h, mobile: w < 500 });
    if (route !== '-') await t.run(`if (!T.store.profile) T.player(); await T.go(${JSON.stringify(route)}); await T.sleep(500);`);
    if (script) console.log(await t.run(readFileSync(script, 'utf8')) ?? '');
    writeFileSync(file, Buffer.from(await t.shot(), 'base64'));
    console.log(file, t.problems.length ? `⚠️ ${[...new Set(t.problems)].join('\n')}` : '');
  },
};

try {
  if (!commands[command]) throw new Error('Usage : node dev/aventure.mjs photos|jouer|sons|ambiances <aventure>, ou rythme|memoire|latence|tour … (voir le début du fichier)');
  await commands[command](...args);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await close();
}
process.exit();
