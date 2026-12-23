// Robot du défi « le rythme récité » : un tour sans jouer, un tour où il tape partout, un tour où il confond les deux
// gongs, puis en rythme, une fois au doigt et une fois au clavier.
export default async (T) => {
  const other = { cang: 'tai', tai: 'cang' };
  await T.follow('.chine-coup', (c, i, turn) => {
    const wanted = c.classList.contains('tai') ? 'tai' : 'cang';
    const kind = turn === 3 ? other[wanted] : wanted;
    if (turn % 2) T.key(kind === 'cang' ? 'KeyF' : 'KeyJ'); else T.hitOn(document.querySelector(`.chine-gong.${kind}`));
  });
};
