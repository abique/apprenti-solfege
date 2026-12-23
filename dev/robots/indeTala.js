// Robot du défi « indeTala » : un tour sans rien faire, un tour où il tape partout, un tour avec les gestes inversés, puis
// juste, une fois au doigt et une fois au clavier.
export default async (T) => {
  const other = { frappe: 'vide', vide: 'frappe' };
  await T.follow('.inde-temps', (c, i, turn) => {
    const wanted = c.dataset.geste || 'frappe';
    const gesture = turn === 3 ? other[wanted] : wanted;
    if (turn % 2) T.key(gesture === 'frappe' ? 'KeyF' : 'KeyJ'); else T.hitOn(document.querySelector(`.inde-geste[data-geste="${gesture}"]`));
  });
};
