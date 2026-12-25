// Le robot de la tour du savoir (js/screens/tower.js). Il lit la question affichée, y répond bien ou mal, et vérifie ce que la tour retient.
// T : les aides de dev/aventure.mjs.
export default async function tour(T) {
  const at = (f) => import(new URL(f, document.baseURI).href);
  const [{ FLOORS }, state, { kindOf }, { VALUES }, { RIDDLES, DOOR }, { fr }] = await Promise.all(['js/tower/index.js', 'js/tower/state.js', 'js/tower/questions.js', 'js/tower/figs.js', 'js/tower/riddles.js', 'js/ui.js'].map(at));
  const host = () => T.all('.ex-play').find((e) => e.question);
  const say = (el) => (el?.textContent || '').replace(/ /g, ' ');
  const click = (label, root = document) => { const b = [...root.querySelectorAll('button')].find((x) => (x.querySelector('.answer-label') || x).textContent === fr(label)); if (!b) throw new Error(`bouton introuvable : ${label}`); b.click(); };
  const wide = () => document.documentElement.scrollWidth - innerWidth;

  /** Répond à la question affichée. good : juste ou faux. */
  async function answer(good) {
    const el = host();
    const q = el.question;
    const over = wide();
    if (over > 0) throw new Error(`la page dépasse de ${over} px : ${q.ask}`);
    switch (kindOf(q)) {
      case 'choix': click(good ? q.good : q.bad[0], el); break;
      case 'ordre': (good ? q.order : [...q.order].reverse()).forEach((x) => click(x, el.querySelector('.tour-reponses'))); await T.sleep(20); click('C’est mon ordre !', el); break;
      case 'jouer': {
        const keys = [...el.querySelectorAll('.pad')];
        const list = good ? q.want : [...q.want.slice(0, -1), q.pads.find((m) => m !== q.want.at(-1))];
        for (const m of list) { T.hitOn(keys[q.pads.indexOf(m)]); await T.sleep(15); }
        break;
      }
      case 'mesure': {
        let left = q.beats - q.given.reduce((a, n) => a + VALUES[n], 0) + (good ? 0 : 0.5);
        for (const n of ['blanche pointée', 'blanche', 'noire', 'croche']) while (left >= VALUES[n]) {
          const b = [...el.querySelectorAll('.piece')].find((x) => x.querySelector('.answer-sub').textContent === n);
          if (!b) break;
          b.click();
          left -= VALUES[n];
        }
        await T.sleep(20);
        click('Fermer la mesure', el);
        break;
      }
      case 'code': [...el.querySelectorAll('.roue-boite')].forEach((w, i) => { const now = Number(w.querySelector('.roue-chiffre').textContent); const want = (Number(q.code[i]) + (good ? 0 : 1)) % 10; for (let k = now; k % 10 !== want; k++) w.querySelector('.roue-pas').click(); }); click('Tourner la clé', el); break;
      case 'paires': {
        const pictures = [...el.querySelectorAll('.tableau')];
        const names = [];
        for (const b of pictures) {
          const n = T.played.length;
          b.click();
          await T.until(() => T.played.length > n);
          names.push(q.pairs.find(([, s]) => s.parts.some((p) => p.instrument === T.played[n].name && p.notes.some((x) => x.midi === T.played[n].midi)))[0]);
          click(good ? names.at(-1) : q.pairs.map((x) => x[0]).find((x) => x !== names.at(-1) && !names.includes(x)) || names[0], el);
          await T.sleep(20);
        }
        click('Accrocher les portraits', el);
        break;
      }
    }
    await T.sleep(60);
    return q;
  }

  /** Répond à toute une série. wrong : les rangs où il se trompe. */
  async function quiz(hash, wrong = []) {
    if (location.hash === hash) await T.go('#/tower');
    await T.go(hash);
    let n = 0;
    const asked = [];
    const surprises = []; // une bonne réponse comptée fausse, ou l'inverse
    while (!document.querySelector('.tour-fin')) {
      const el = await T.until(host);
      if (n > 60) throw new Error(`série sans fin : ${hash}`);
      const good = !wrong.includes(n++);
      const q = await answer(good);
      if (el.isConnected && el.question === q && !!document.querySelector('.tour-relire-bouton') === good) surprises.push(`${good ? 'bonne' : 'mauvaise'} réponse mal comptée : ${JSON.stringify(q)}`);
      asked.push(q.ask);
      if (el.isConnected) (await T.until(() => T.btn('Continuer') || T.btn('Terminer'))).click();
      await T.sleep(30);
    }
    return { n, surprises, title: say(document.querySelector('.tour-fin h2')) };
  }

  /** Met la tour dans un état : n étages construits (dans un ordre mélangé), g dorés. */
  function build(p, n, { gold = 0, extra = 0, riddles = 0, done = false } = {}) {
    const order = [4, 0, 9, 2, 12, 6, 1, 15, 8, 3, 10, 5, 13, 7, 11, 14].map((i) => FLOORS[i]);
    const light = (f, count = f.savoirs.length) => f.savoirs.slice(0, count).forEach((s) => { while (!state.isLit(p, f, s)) state.rightAnswer(p, f, s); });
    order.slice(0, n).forEach((f) => light(f));
    order.slice(0, gold).forEach((f) => state.gild(p, f));
    order.slice(n, n + extra).forEach((f, i) => light(f, 1 + (i % 3)));
    RIDDLES.slice(0, riddles).forEach((r) => state.solveRiddle(p, r));
    if (done) state.finishTower(p);
    T.store.save();
  }
  return { FLOORS, RIDDLES, DOOR, state, host, say, click, answer, quiz, build, wide };
}
