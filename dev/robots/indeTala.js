// Robot du défi « indeTala » : un tour sans rien faire, un tour où il tape partout, un tour avec les gestes inversés, puis juste.
export default async (T) => {
  const other = { frappe: 'vide', vide: 'frappe' };
  await T.follow('.inde-temps', (c, i, turn) => {
    const gesture = c.dataset.geste || 'frappe';
    T.hitOn(document.querySelector(`.inde-geste[data-geste="${turn === 3 ? other[gesture] : gesture}"]`));
  });
};
