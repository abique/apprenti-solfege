// Joue le labyrinthe musical : il retrouve à l'oreille la forme de la mélodie, et choisit le couloir qui a la même.
// Au premier carrefour, il se trompe partout où c'est possible, pour voir les culs-de-sac, les indices et l'aide.
export default async (T, spec, level) => {
  const signs = (midis) => midis.slice(1).map((m, i) => (m > midis[i] ? '+' : m < midis[i] ? '-' : '=')).join('');
  const total = spec.songs[level][0].length;
  let turns = 0;
  while (document.querySelector('.dots') && turns < total) {
    T.played.length = 0;
    await T.until(() => T.status().startsWith('Quel couloir'), 30000);
    const want = signs(T.played.filter((n) => n.name === spec.instrument).map((n) => n.midi));
    const ways = T.all('.gl-way');
    if (ways.length !== spec.ways[level]) throw new Error(`${ways.length} couloirs au lieu de ${spec.ways[level]}`);
    if (ways.filter((w) => w.dataset.contour === want).length !== 1) throw new Error(`il faut un seul couloir de forme ${want} : ${ways.map((w) => w.dataset.contour)}`);
    if (!turns) {
      for (const [i, wrong] of ways.filter((w) => w.dataset.contour !== want).slice(0, 2).entries()) {
        wrong.click();
        await T.until(() => T.status().startsWith(i ? 'Touche le couloir' : 'Quel couloir'), 30000);
      }
    }
    ways.find((w) => w.dataset.contour === want).click();
    turns++;
    if (turns < total) await T.until(() => !T.all('.gl-way').includes(ways[0]), 30000);
  }
  await T.until(() => !document.querySelector('.dots'), 40000);
};
