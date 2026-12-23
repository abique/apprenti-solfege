// Robot du défi « souffle en relais » : deux respirations ratées (rien, puis trop tard), puis il souffle juste avant que
// Tashi s'arrête et relâche quand il est revenu, une fois au doigt et une fois au clavier (la touche reste appuyée).
export default async (T) => {
  const button = document.querySelector('.tibet-trompe');
  const tashi = document.querySelector('.tibet-relais .creature');
  const going = () => !!document.querySelector('.dots');
  const playing = () => tashi.classList.contains('tibet-joues');
  const touch = (type) => button.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1 }));
  const press = (type) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true, cancelable: true }));
  const quiet = () => T.until(() => !going() || !playing(), 20000);
  const back = () => T.until(() => !going() || playing(), 20000);
  await back();
  for (let turn = 0; going(); turn++) {
    if (turn > 1) await T.until(() => !going() || button.classList.contains('tibet-bientot'), 20000);
    else await quiet();
    if (turn === 1) await T.sleep(900);
    if (turn && going()) { if (turn % 2) touch('pointerdown'); else press('keydown'); }
    await quiet();
    await back();
    await T.sleep(280);
    if (turn % 2) touch('pointerup'); else press('keyup');
  }
};
