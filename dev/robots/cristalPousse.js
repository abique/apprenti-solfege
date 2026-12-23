// Robot du défi « faire pousser un accord » : une touche sur deux, après trois erreurs (trop serré, mauvais sens, trop loin).
export default async (T, spec, level) => {
  const at = (m) => T.all('.pad')[spec.midis.indexOf(m)];
  let failed = 0;
  for (const { root, size, down } of spec.rounds[level]) {
    const name = T.text(at(root).querySelector('strong'));
    await T.until(() => T.status().includes(`${down ? 'depuis' : 'sur'} ${name} `), 10000);
    const i = spec.midis.indexOf(root);
    const way = down ? -1 : 1;
    if (!failed++) for (const k of [1, 3]) { T.all('.pad')[i + way * k].click(); await T.sleep(300); }
    for (let k = 1; k < size; k++) { T.all('.pad')[i + way * 2 * k].click(); await T.sleep(120); }
    await T.sleep(400);
  }
  await T.until(() => !document.querySelector('.dots'), 10000);
};
