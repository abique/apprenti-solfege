// Robot du défi « courbes de chant » : il retient ce que la voix a chanté, puis promène son doigt (ou les flèches) sur la
// page. Il choisit d'abord une mauvaise courbe, et dessine d'abord deux fausses fins, pour voir les deux aides.
export default async (T) => {
  const { VOICE_LOW, curveAt, CURVES } = await import(new URL('js/adventures/kits/tibet.js', document.baseURI).href);
  const PAPER = { w: 640, h: 250, left: 56, right: 600, low: 214, step: 12.4 };
  const going = () => !!document.querySelector('.dots');
  // La voix passe par ici : on note la courbe entendue.
  let heard = null;
  const play = T.INSTRUMENTS.tibetChant;
  T.INSTRUMENTS.tibetChant = (midi, o = {}) => { if (Array.isArray(o.to)) heard = [midi, ...o.to].map((m) => m - VOICE_LOW); return play(midi, o); };
  const at = (x) => heard[Math.round(x * (heard.length - 1))];
  const page = document.querySelector('.tibet-page');
  const svg = page.querySelector('svg');
  const send = (type, x, s) => {
    const r = svg.getBoundingClientRect();
    page.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX: r.left + ((PAPER.left + x * (PAPER.right - PAPER.left)) / PAPER.w) * r.width, clientY: r.top + ((PAPER.low - s * PAPER.step) / PAPER.h) * r.height }));
  };
  const key = (type, k) => document.body.dispatchEvent(new KeyboardEvent(type, { key: k, code: k, bubbles: true, cancelable: true }));
  const pearl = () => {
    const m = document.querySelector('.tibet-perle').getAttribute('transform')?.match(/translate\(([\d.-]+) ([\d.-]+)\)/);
    return m ? [(m[1] - PAPER.left) / (PAPER.right - PAPER.left), (PAPER.low - m[2]) / PAPER.step] : [0, 0];
  };
  const mine = () => T.status().startsWith('À toi');
  let wrongPick = 0, wrongEnd = 0, turn = 0;
  while (going()) {
    const cards = T.all('.answer[data-courbe]').filter((b) => !b.disabled);
    if (cards.length && !document.querySelector('.answer.good') && heard) {
      const right = Object.keys(CURVES).find((id) => heard.every((s, i) => Math.abs(s - curveAt(CURVES[id].points, i / (heard.length - 1))) < 0.01));
      const wanted = wrongPick < 2 && cards.length > 1 ? cards.find((b) => b.dataset.courbe !== right) : cards.find((b) => b.dataset.courbe === right);
      if (wanted.dataset.courbe !== right) wrongPick++;
      wanted.click();
      await T.sleep(600);
      continue;
    }
    if (!mine()) { await T.sleep(40); continue; }
    turn++;
    const cut = document.querySelector('.tibet-croque').innerHTML ? 0.5 : 2;
    const fool = cut < 1 && wrongEnd < 2;
    if (fool) wrongEnd++;
    const aim = (x) => (fool && x > 0.66 ? (at(1) > 7 ? 0 : 14) : at(Math.min(1, x)));
    if (turn % 3 === 2 && !fool) {
      // Au clavier : la perle avance tant que la hauteur est bonne.
      key('keydown', 'ArrowRight');
      let up = false, down = false;
      while (going() && mine()) {
        const [x, s] = pearl();
        const d = aim(x + 0.03) - s;
        const want = [d > 0.4, d < -0.4];
        if (want[0] !== up) { up = want[0]; key(up ? 'keydown' : 'keyup', 'ArrowUp'); }
        if (want[1] !== down) { down = want[1]; key(down ? 'keydown' : 'keyup', 'ArrowDown'); }
        if (x >= 0.99) break;
        await T.sleep(16);
      }
      for (const k of ['ArrowRight', 'ArrowUp', 'ArrowDown']) key('keyup', k);
    } else {
      send('pointerdown', 0, at(0));
      for (let x = 0; x <= 1.0001 && going() && mine(); x += 0.01) { send('pointermove', x, aim(x)); await T.sleep(38); }
      for (let i = 0; i < 40 && going() && mine() && pearl()[0] < 0.99; i++) { send('pointermove', 1, aim(pearl()[0] + 0.02)); await T.sleep(40); }
      send('pointerup', 1, aim(1));
    }
    await T.sleep(700);
  }
};
