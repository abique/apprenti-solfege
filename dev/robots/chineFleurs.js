// Robot du défi « ajouter des fleurs » : il écoute la branche de Huahua, compte les notes sur chaque bouton, et choisit la
// fleur qui en chante autant. Au premier tour, il répond trois fois trop vite, pour voir les trois aides.
export default async (T, spec, level) => {
  const { unit } = spec.levels[level];
  const NAMES = { 1: 'bouton', 2: 'jasmin', 3: 'lotus', 4: 'prunier' };
  const buds = () => T.all('.chine-bouton');
  const check = () => T.btn('C’est la même');
  let before = null;
  for (let round = 0; round < spec.levels[level].flowers.length; round++) {
    await T.until(() => buds().length && buds()[0] !== before && T.status().includes('À toi'), 40000);
    before = buds()[0];
    const heard = T.played.filter((n) => n.name === 'dizi' && !n.quiet);
    const step = 4 * unit * 1000;
    const start = heard.at(-1).at - (buds().length - 1) * step; // la dernière note est toujours toute seule, à la maison
    const count = buds().map((_, i) => heard.filter((n) => n.at > start + i * step - 40 && n.at < start + (i + 1) * step - 40).length);
    if (!round) for (let i = 0; i < 3; i++) {
      check().click();
      await T.sleep(400);
      if (i && !document.querySelector('.chine-bouton.doute')) throw new Error('les boutons différents ne bougent pas');
      if (i === 2 && !T.all('.chine-compte').some((x) => T.text(x))) throw new Error('le nombre de notes n’apparaît pas');
      await T.sleep(1500);
    }
    for (let i = 0; i < buds().length - 1; i++) {
      for (let k = 0; k < 4 && !buds()[i].getAttribute('aria-label').includes(NAMES[count[i]]); k++) { if (i % 2) T.key(`Digit${i + 1}`); else buds()[i].click(); await T.sleep(120); }
      if (!buds()[i].getAttribute('aria-label').includes(NAMES[count[i]])) throw new Error(`aucune fleur à ${count[i]} notes`);
    }
    check().click();
    await T.until(() => !document.querySelector('.dots') || /tous ensemble/.test(T.status()), 3000);
  }
  await T.until(() => !document.querySelector('.dots'), 40000);
};
