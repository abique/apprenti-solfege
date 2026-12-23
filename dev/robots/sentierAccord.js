// Robot du défi « accorder le tambour d'eau » (kit amerique) : il se guide à l'oreille, sur les notes vraiment jouées.
// Au premier tambour, il valide trop tôt deux fois, puis il part une fois du mauvais côté.
export default async (T, spec, level) => {
  const { gaps } = spec.levels[level];
  const pair = () => T.played.filter((n) => n.name === 'tambourEau').slice(-2).map((n) => n.midi);
  const press = async (label) => { T.played.length = 0; T.btn(label).click(); await T.sleep(60); };
  for (let round = 0; round < gaps.length; round++) {
    await T.until(() => T.status().startsWith('Écoute') && !T.btn('C’est la même note').disabled && T.played.length > 1, 15000);
    if (round === 0) {
      for (const expected of ['Pas encore', 'Je t’aide']) {
        T.btn('C’est la même note').click();
        await T.until(() => T.text(document.querySelector('.bubble')).startsWith(expected), 3000);
      }
      if (!document.querySelector('.accord-plus.aide')) throw new Error('aucun bouton ne montre le bon sens après deux erreurs');
      await T.sleep(1500);
      const [model, mine] = pair();
      const wrong = T.btn(model > mine ? 'Détendre' : 'Tendre');
      if (!wrong.disabled) { T.played.length = 0; wrong.click(); await T.sleep(60); }
    }
    for (let i = 0; ; i++) {
      const [model, mine] = pair();
      if (model === mine) break;
      if (i > 12) throw new Error('le tambour ne s’accorde jamais');
      await press(model > mine ? 'Tendre' : 'Détendre');
      await T.sleep(250);
    }
    T.played.length = 0;
    T.btn('C’est la même note').click();
    await T.sleep(400);
  }
};
