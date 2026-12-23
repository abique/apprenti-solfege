// Robot du défi « la musique en chiffres » : il lit la feuille comme un enfant, chiffre après chiffre, avec les points
// au-dessus et en dessous. Il se trompe deux fois au premier chiffre, et cherche d'abord une corde au 4 qui n'en a pas.
export default async (T, spec, level) => {
  const NAMES = { 1: 'Do', 2: 'Ré', 3: 'Mi', 4: 'Mi', 5: 'Sol', 6: 'La', 7: 'La' };
  const strings = () => T.all('.pads-guzheng .pad').filter((b) => !b.hidden).sort((a, b) => a.style.order - b.style.order);
  const visible = (b) => T.text(b.querySelector('strong'));
  const seen = new Set();
  let wrong = 0;
  while (document.querySelector('.dots')) {
    const cell = document.querySelector('.chine-chiffre.now');
    if (!cell || !/Lis|Et celle|Tiens/.test(T.status())) { await T.sleep(40); continue; }
    const digit = Number(T.text(cell.querySelector('b')));
    const same = strings().filter((b) => visible(b) === NAMES[digit]);
    const high = T.text(cell.querySelector('.haut'));
    const low = T.text(cell.querySelector('.bas'));
    // « La » existe en bas et au milieu, « Do » au milieu et en haut.
    const middle = strings().filter((b) => visible(b) === 'La').length > 1 && (digit === 6 || digit === 7) ? 1 : 0;
    const string = high && digit === 1 ? same.at(-1) : low ? same[0] : same[Math.min(middle, same.length - 1)];
    if (!string) throw new Error(`pas de corde pour le ${digit}`);
    if (wrong < 2) { wrong++; strings().find((b) => b !== string).click(); await T.sleep(250); continue; }
    if (digit === 4 || digit === 7) {
      if (!seen.has(digit)) { seen.add(digit); string.click(); await T.sleep(250); }
      if (digit === 4) T.key('Space'); else T.btn('main gauche').click();
      if (!document.querySelector('.chine-appui.on')) throw new Error('la main gauche n’appuie pas');
      string.click();
    } else if (!high && !low && level < 2 && digit % 2) T.key(`Digit${digit}`); // au clavier, on tape le chiffre lui-même
    else string.click();
    await T.sleep(160);
  }
};
