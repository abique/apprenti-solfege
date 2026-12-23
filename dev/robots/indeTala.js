// Robot du défi « indeTala » : il ne fait d'abord rien, puis inverse les deux gestes, puis suit la lumière.
export default async (T) => {
  const press = (gesture) => T.all('.inde-geste').find((b) => b.dataset.geste === gesture).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  const other = { frappe: 'vide', vide: 'frappe' };
  let turns = 0;
  let mine = false;
  const watcher = new MutationObserver((changes) => {
    const ready = !!document.querySelector('.inde-geste.pret');
    if (ready && !mine) turns++;
    mine = ready;
    if (!ready || turns < 2) return;
    for (const { target, oldValue } of changes) {
      const gesture = target.dataset.geste;
      if (gesture && target.classList.contains('inde-temps') && target.classList.contains('now') && !(oldValue || '').split(' ').includes('now')) press(turns < 3 ? other[gesture] : gesture);
    }
  });
  watcher.observe(document.querySelector('.ex-stage'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  await T.until(() => !document.querySelector('.dots'), 145000);
  watcher.disconnect();
};
