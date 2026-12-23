// Robot du défi « ranger les pierres » : il tape sur chaque pierre, retient sa hauteur, et choisit la plus grave.
// Il se trompe deux fois au début, pour voir l'indice puis l'aide.
export default async (T) => {
  let failed = 0;
  while (document.querySelector('.dots')) {
    const rocks = T.all('.cristal-rock:not(.gone)');
    if (!rocks.length) { await T.sleep(150); continue; }
    const heard = [];
    for (const r of rocks) {
      T.played.length = 0;
      r.click();
      heard.push([T.played[0]?.midi, r]);
      await T.sleep(60);
    }
    if (heard.some(([m]) => m === undefined)) { await T.sleep(150); continue; } // la partie vient de finir
    heard.sort((a, b) => a[0] - b[0]);
    const wrong = failed < 2;
    if (wrong) failed++;
    heard.at(wrong ? -1 : 0)[1].click();
    T.btn('la plus grave').click();
    await T.sleep(wrong ? 500 : 120);
  }
};
