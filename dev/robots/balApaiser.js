// Robot du défi « apaiser l'accord » : il essaie chaque clé, écoute l'accord où elle mène, et garde celle où rien ne frotte.
// Il se trompe d'abord exprès, pour vérifier les conseils, puis l'aide renforcée (la bonne clé qui brille).
const rubs = (midis) => midis.flatMap((a, i) => midis.slice(i + 1).map((b) => Math.abs(a - b) % 12)).filter((d) => [1, 2, 6, 10, 11].includes(d)).length;

export default async (T) => {
  const turn = T.all('.ex-stage .btn.big.good')[0];
  let last = null;
  let round = 0;
  while (document.querySelector('.dots')) {
    const keys = T.all('.bal-key');
    if (!keys.length || keys[0] === last) { await T.sleep(100); continue; }
    last = keys[0];
    await T.sleep(150);
    const heard = [];
    for (const key of keys) {
      T.played.length = 0;
      // Une fois sur deux, au clavier : le chiffre de la clé.
      if (round % 2) document.dispatchEvent(new KeyboardEvent('keydown', { key: String(keys.indexOf(key) + 1), bubbles: true }));
      else key.click();
      await T.sleep(40);
      const organ = T.played.filter((n) => n.name === 'orgue');
      const end = Math.max(...organ.map((n) => n.at));
      heard.push({ key, rubs: rubs(organ.filter((n) => end - n.at < 200).map((n) => n.midi)) });
    }
    const calm = heard.filter((x) => x.rubs === 0);
    if (calm.length !== 1) throw new Error(`il faut une seule clé calme : ${heard.map((x) => x.rubs).join(', ')}`);
    const wrong = heard.filter((x) => x.rubs > 0);
    for (const { key } of round === 0 ? wrong.slice(0, 1) : round === 3 ? wrong.slice(0, 2) : []) {
      key.click();
      turn.click();
      await T.sleep(60);
      if (!key.disabled) throw new Error('une clé essayée pour rien devrait se reposer');
    }
    if (round === 3 && wrong.length > 1 && !calm[0].key.classList.contains('reveal')) throw new Error('après deux erreurs, la bonne clé doit briller');
    calm[0].key.click();
    turn.click();
    round++;
    await T.sleep(200);
  }
};
