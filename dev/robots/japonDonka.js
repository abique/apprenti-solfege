// Robot du défi « don / ka » : un tour sans jouer, un tour où il tape partout, un tour aux mauvaises places, puis en rythme,
// une fois au doigt et une fois au clavier.
export default async (T) => {
  const kindOf = (c) => (c.classList.contains('don') ? 'don' : c.classList.contains('ka') ? 'ka' : null);
  const other = { don: 'ka', ka: 'don' };
  await T.follow('.japon-cell', (c, i, turn) => {
    const wanted = kindOf(c) || 'don';
    const kind = turn === 3 ? other[wanted] : wanted;
    if (turn % 2) T.key(kind === 'don' ? 'KeyF' : 'KeyJ'); else T.hitOn(document.querySelector(`.japon-${kind}`));
  });
};
