// Robot du défi « biblioRimes » : il écoute les vers, retient leur fin, et marie ceux qui finissent pareil.
export default async (T) => {
  let errors = 0;
  const cards = () => T.all('.biblio-vers');
  while (document.querySelector('.dots')) {
    const ends = new Map(); // carte → ses trois dernières notes
    const hear = async (card) => {
      const from = T.played.length;
      card.click();
      await T.sleep(2350); // un vers dure deux secondes ; juste après, le jeu compare les deux fins
      const notes = T.played.slice(from).filter((n) => n.name === 'clavecin' && !n.quiet).sort((a, b) => a.at - b.at);
      ends.set(card, notes.slice(-3).map((n) => n.midi).join());
    };
    const open = () => cards().filter((c) => !c.disabled);
    while (open().length) {
      const [first, ...others] = open();
      await hear(first);
      const same = others.find((c) => ends.get(c) === ends.get(first));
      const different = others.find((c) => ends.has(c) && ends.get(c) !== ends.get(first));
      const second = errors ? same || others.find((c) => !ends.has(c)) : different || others[0];
      await hear(second);
      if (ends.get(first) !== ends.get(second)) errors++;
      const paired = second.disabled;
      if (paired !== (ends.get(first) === ends.get(second))) throw new Error('le jeu et l’oreille ne sont pas d’accord sur une rime');
      await T.sleep(150);
    }
    const next = await T.until(() => T.btn('Un autre poème') || T.btn('Continuer'), 8000);
    if (T.all('.biblio-ligne').some((l) => !l.querySelector('.biblio-fin svg'))) throw new Error('il manque une rime dans le poème final');
    await T.sleep(700);
    next.click();
    await T.sleep(400);
  }
  if (!errors) throw new Error('le robot devait se tromper au moins une fois');
};
