// Robot du défi « ma » : il compte le silence, et se trompe d'abord (trop tôt, puis trop tard, puis plus du tout).
export default async (T, spec, level) => {
  const pulse = spec.pulse[level] * 1000;
  const mistakes = [(target) => target - pulse * 0.85, (target) => target + pulse * 0.95, null];
  let tries = 0;
  while (document.querySelector('.dots')) {
    const pad = document.querySelector('.japon-shishi');
    await T.until(() => pad.classList.contains('ready') || !document.querySelector('.dots'), 40000);
    if (!document.querySelector('.dots')) break;
    const beats = T.all('.japon-ma-line .ma').length;
    const lastLead = T.played.filter((n) => n.name === spec.instrument && !n.quiet).at(-1);
    const target = lastLead.at + pulse * (beats + 1);
    const wrong = mistakes[tries++];
    // Ensuite, au bon moment à 90 ms près, comme un enfant sur une tablette un peu lente.
    const when = wrong === null ? null : wrong ? wrong(target) : target + (tries % 2 ? 90 : -40);
    if (when !== null) {
      await T.sleep(Math.max(0, when - performance.now()));
      pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    }
    await T.until(() => !pad.classList.contains('ready'), 20000);
  }
};
