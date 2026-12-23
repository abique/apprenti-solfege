// Robot du défi « damer le toit » : un tour sans jouer, un tour où il tape partout, un tour où le pied et le bâton sont
// inversés, puis en rythme, une fois au doigt et une fois au clavier.
export default async (T) => {
  const other = { dame: 'pas', pas: 'dame' };
  await T.follow('.tibet-case', (c, i, turn) => {
    const wanted = c.dataset.geste || 'dame';
    const kind = turn === 3 ? other[wanted] : wanted;
    if (turn % 2) T.key(kind === 'dame' ? 'KeyF' : 'KeyJ'); else T.hitOn(document.querySelector(`.tibet-geste[data-geste="${kind}"]`));
  });
};
