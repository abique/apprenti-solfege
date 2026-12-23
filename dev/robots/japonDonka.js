// Robot du défi « don / ka » : un tour sans jouer, un tour où il tape partout, un tour aux mauvaises places, puis en rythme.
export default async (T) => {
  const kindOf = (c) => (c.classList.contains('don') ? 'don' : c.classList.contains('ka') ? 'ka' : null);
  const other = { don: 'ka', ka: 'don' };
  await T.follow('.japon-cell', (c, i, turn) => {
    const kind = kindOf(c) || 'don';
    T.hitOn(document.querySelector(`.japon-${turn === 3 ? other[kind] : kind}`));
  });
};
