// Robot du défi « biblioOrbites » : il écoute le ciel mystère, reconnaît les voix et leur vitesse, puis allume les bonnes planètes.
export default async (T, spec, level) => {
  const planets = spec.planets.filter((p) => spec.levels[level].planets.includes(p.id));
  const buttons = () => T.all('.biblio-planete');
  let wrong = 0;
  while (document.querySelector('.dots')) {
    await T.until(() => !T.status().includes('exactement'), 8000);
    if (!document.querySelector('.dots')) break;
    const from = T.played.length;
    T.btn('Ciel mystère').click();
    await T.until(() => /À toi|ton ciel/.test(T.status()), 9000);
    const heard = T.played.slice(from).filter((n) => !n.quiet);
    const zero = Math.min(...heard.map((n) => n.at));
    const beats = (p) => heard.filter((n) => n.name === p.instrument && p.song.includes(n.midi)).map((n) => Math.round((n.at - zero) / (spec.pulse * 1000)) % 12);
    // Deux planètes peuvent avoir la même voix : une planète est là si l'on entend tous ses passages…
    const steps = (p) => Array.from({ length: p.laps }, (_, k) => (k * 12) / p.laps);
    const there = planets.filter((p) => {
      const b = beats(p);
      const twins = planets.filter((q) => q !== p && q.instrument === p.instrument);
      // … et l'un au moins qu'une jumelle n'expliquerait pas.
      return steps(p).every((x) => b.includes(x)) && (!twins.length || steps(p).some((x) => b.includes(x) && !twins.some((q) => steps(q).includes(x))));
    });
    const set = async (want) => {
      for (const [i, p] of planets.entries()) {
        if ((buttons()[i].getAttribute('aria-pressed') === 'true') !== want.includes(p)) { buttons()[i].click(); await T.sleep(120); }
      }
    };
    // Premier ciel : deux erreurs, une planète en trop puis une mauvaise planète. L'aide doit alors s'allumer.
    for (; wrong < 2; wrong++) {
      const spare = planets.filter((p) => !there.includes(p));
      await set(wrong ? [spare[0]] : [...there, spare[0]]);
      T.btn('C’est le même').click();
      await T.sleep(300);
      if (T.status().includes('exactement')) throw new Error('un ciel faux a été accepté');
      let lit = 0;
      await T.until(() => T.status().includes('Écoute bien'), 5000);
      while (!/À toi|ton ciel/.test(T.status())) {
        lit = Math.max(lit, ...T.all('[data-ring]').map((r) => Number(getComputedStyle(r).opacity)));
        await T.sleep(40);
      }
      if (lit > 0.5 !== wrong > 0) throw new Error(wrong ? 'après deux erreurs, les orbites devaient s’allumer' : 'les orbites s’allument trop tôt');
    }
    await set(there);
    await T.sleep(500);
    T.btn('C’est le même').click();
    await T.sleep(200);
    if (document.querySelector('.dots') && !T.status().includes('exactement')) throw new Error(`ciel refusé : ${there.map((p) => p.name).join(', ')}`);
  }
};
