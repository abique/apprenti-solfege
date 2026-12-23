// Robot du défi « don / ka » : un essai sans jouer, un essai tout au milieu (mauvaise place), puis en rythme.
export default async (T, spec, level) => {
  const tap = (kind) => document.querySelector(`.japon-${kind}`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  let tries = 0;
  while (document.querySelector('.dots')) {
    const drum = document.querySelector('.japon-drum');
    T.played.length = 0;
    await T.until(() => drum.classList.contains('ready') || !document.querySelector('.dots'), 40000);
    if (!document.querySelector('.dots')) break;
    const cells = T.all('.japon-cell').map((c) => (c.classList.contains('don') ? 'don' : c.classList.contains('ka') ? 'ka' : null));
    const kane = T.played.filter((n) => n.name === 'kane');
    const pulse = (kane[1].at - kane[0].at) / 2;
    const origin = kane[0].at + cells.length * pulse;
    const mode = tries++;
    if (mode) for (const turn of [0, 1]) for (const [i, kind] of cells.entries()) {
      if (!kind) continue;
      await T.sleep(Math.max(0, origin + (turn * cells.length + i) * pulse + 50 - performance.now()));
      tap(mode === 1 ? (kind === 'don' ? 'ka' : 'don') : kind);
    }
    await T.until(() => !drum.classList.contains('ready'), 20000);
  }
};
