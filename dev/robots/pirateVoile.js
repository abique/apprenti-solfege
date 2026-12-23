// Robot du défi « pirateVoile » : un tour sans tirer, un tour où il tire tout le temps, puis avec l'équipage. Doigt et clavier alternent.
export default async (T) => {
  await T.follow('.pirate-hisser .beat', (cell, i, turn) => {
    if (turn === 1 || (turn > 2 && !cell.classList.contains('pirate-tirer'))) return;
    if (turn % 2) T.hitOn(document.querySelector('.pirate-tire')); else T.key(i % 4 ? 'Space' : 'KeyF');
  });
};
