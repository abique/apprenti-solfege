// Robot du défi « trois contre deux » : un tour sans jouer, un tour où il tape partout, puis sa ligne, au doigt et au clavier.
// Une main par ligne au dernier niveau : les deux tombent ensemble au début de chaque moitié du tour.
export default async (T) => {
  await T.follow('.afrique-temps', (c, i, turn) => {
    const lines = c.dataset.deux && turn > 2 ? ['deux', 'trois'] : [c.dataset.son || T.all('.afrique-tambour')[0].className.match(/deux|trois|cloche/)[0]];
    const alone = T.all('.afrique-tambour').length === 1;
    for (const line of lines) {
      if (turn % 2) T.key(alone ? (turn % 4 === 1 ? 'Space' : 'KeyL') : line === 'trois' ? 'KeyJ' : 'KeyF'); else T.hitOn(document.querySelector(`.afrique-tambour.${line}`));
    }
  });
};
