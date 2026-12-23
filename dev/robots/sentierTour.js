// Robot du défi « chacun son tour » (kit amerique) : il écoute l'exemple du deuxième tour, puis chante aux mêmes places.
// Au premier jeu, il chante d'abord en même temps que le harfang, puis il oublie de jouer.
export default async (T, spec, level) => {
  const { rounds } = spec.levels[level];
  const pad = document.querySelector('.tour-rond.moi');
  const tap = () => pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  const heard = (midi) => T.played.filter((n) => n.name === 'gorge' && !n.quiet && n.midi === midi).map((n) => n.at + 30);
  for (let round = 0, tries = 0; round < rounds.length;) {
    T.played.length = 0;
    await T.until(() => T.status().startsWith('Écoute') && heard(spec.hers).length, 15000);
    const perTurn = document.querySelectorAll('.tour-piste.elle .plein').length;
    const hers = heard(spec.hers);
    const turn = hers[perTurn] - hers[0];
    const model = heard(spec.mine).slice(0, document.querySelectorAll('.tour-piste.moi .plein').length);
    const attempt = round === 0 ? tries++ : 2;
    const goals = attempt === 1 ? [] : [1, 2, 3].flatMap((k) => (attempt === 0 ? hers.slice(perTurn, perTurn * 2) : model).map((t) => t + k * turn + 35));
    for (const t of goals) { await T.sleep(Math.max(0, t - performance.now())); tap(); }
    await T.until(() => !document.querySelector('.pas.now') && !T.status().startsWith('À toi') && !T.status().startsWith('Écoute') && !T.status().startsWith('Ta place'), 30000);
    const won = !T.status().startsWith('On recommence');
    if (attempt < 2 && won) throw new Error('une manche ratée est comptée comme réussie');
    if (attempt === 2 && !won) throw new Error(`manche ${round + 1} refusée alors qu’elle est bien jouée`);
    if (won) round++;
  }
};
