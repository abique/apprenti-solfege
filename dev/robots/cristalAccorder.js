// Robot du défi « accorder le cristal » : comme un enfant, il fait glisser le curseur et s'arrête quand l'onde se calme.
// Au premier cristal, il s'éloigne d'abord deux fois, pour voir l'indice puis la flèche.
export default async (T, spec, level) => {
  const slider = document.querySelector('.cristal-slider');
  const lake = document.querySelector('.cristal-lake');
  const put = (v) => { slider.value = String(v); slider.dispatchEvent(new Event('input', { bubbles: true })); };
  for (const [round] of spec.rounds[level].entries()) {
    await T.until(() => !slider.disabled, 10000);
    const from = Number(slider.value);
    if (!round) for (const v of [from > 500 ? 990 : 10, from > 500 ? 1000 : 0]) { put(v); await T.sleep(1700); }
    for (let v = 0; v <= 1000 && !slider.disabled; v += 10) {
      put(v);
      await T.sleep(45);
      if (lake.classList.contains('calm')) { await T.until(() => slider.disabled, 4000); break; }
    }
    if (!slider.disabled) throw new Error('l’onde ne s’est jamais calmée');
    await T.sleep(500);
  }
  await T.until(() => !document.querySelector('.dots'), 10000);
};
