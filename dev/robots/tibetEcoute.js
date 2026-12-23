// Robot du défi « écouter jusqu'au bout » : il dit trop tôt que le son a disparu, puis attend vraiment la fin. Il se trompe
// deux fois de visiteur, pour voir les deux aides, puis reconnaît celui qu'il a entendu en premier.
export default async (T) => {
  const { GUESTS } = await import(new URL('js/adventures/kits/tibet.js', document.baseURI).href);
  const idOf = Object.fromEntries(Object.entries(GUESTS).map(([id, g]) => [g.sound, id]));
  const going = () => !!document.querySelector('.dots');
  let wrong = 0, early = 0, key = false;
  while (going()) {
    const gone = document.querySelector('.tibet-parti');
    const cards = T.all('.answer[data-invite]').filter((b) => !b.disabled);
    if (cards.length && !document.querySelector('.answer.good, .answer.bad')) {
      const guests = T.played.filter((n) => idOf[n.name]).sort((a, b) => a.at - b.at);
      const from = Math.max(...T.played.filter((n) => ['tingsha', 'tibetCloche'].includes(n.name)).map((n) => n.at));
      const first = idOf[guests.find((n) => n.at > from).name];
      const wanted = wrong < 2 ? (wrong++, cards.find((b) => b.dataset.invite !== first)) : cards.find((b) => b.dataset.invite === first);
      wanted.click();
      await T.sleep(1500);
    } else if (gone && !gone.hidden) {
      // Le son sonne : une ou deux fois trop tôt, puis toutes les demi-secondes jusqu'à ce que ce soit vrai.
      if (early++ < 2) await T.sleep(900); else await T.sleep(1500);
      if (key) T.key('Space'); else gone.click();
      key = !key;
    } else await T.sleep(100);
  }
};
