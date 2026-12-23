// Robot du défi « djembé » : un tour sans jouer, un tour où il tape partout, un tour avec les mauvais sons au bon moment,
// puis juste, une fois au doigt et une fois au clavier.
export default async (T) => {
  const KEYS = { basse: 'Space', ton: 'KeyF', claque: 'KeyJ' };
  const other = { basse: 'ton', ton: 'claque', claque: 'basse' };
  await T.follow('.afrique-frappe', (c, i, turn) => {
    const wanted = c.dataset.son || 'ton';
    const sound = turn === 3 ? other[wanted] : wanted;
    if (turn % 2) T.key(KEYS[sound]); else T.hitOn(document.querySelector(`.afrique-zone.${sound}`));
  });
};
