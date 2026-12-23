// Robot du défi « les deux parties de mbira » : à chaque manche, il valide trop tôt (il doit être refusé), puis il fait glisser
// la bande par le chemin le plus court : flèches du clavier, boutons, ou doigt sur la bande.
export default async (T) => {
  const stage = () => document.querySelector('.afrique-emboite');
  const offset = () => Number(stage().dataset.decalage);
  const step = async (d, how) => {
    if (how === 0) T.key(d < 0 ? 'ArrowLeft' : 'ArrowRight');
    else if (how === 1) T.all('.afrique-fleche')[d < 0 ? 0 : 1].click();
    else {
      const strip = document.querySelector('.afrique-glisse');
      const cell = strip.querySelector('i').getBoundingClientRect().width + 4;
      const send = (type, x) => strip.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX: x }));
      send('pointerdown', 200); send('pointermove', 200 + d * cell); send('pointerup', 200 + d * cell);
    }
    await T.sleep(150);
  };
  let round = 0;
  while (document.querySelector('.dots')) {
    if (stage().classList.contains('gagne') || !offset()) { await T.sleep(100); continue; }
    await T.sleep(700);
    const from = offset();
    T.key('Space');
    await T.sleep(300);
    if (stage().classList.contains('gagne')) throw new Error('un mauvais emboîtement a été accepté');
    if (round === 1) { T.btn('Ça s’emboîte').click(); await T.sleep(200); }
    const d = from <= 6 ? -1 : 1;
    for (let k = 0; k < 12 && offset(); k++) await step(d, (round + k) % 3);
    if (offset()) throw new Error('la bande ne glisse pas');
    await T.sleep(300);
    if (round % 2) T.key('Space'); else T.btn('Ça s’emboîte').click();
    round++;
    await T.until(() => !document.querySelector('.dots') || offset(), 20000);
  }
};
