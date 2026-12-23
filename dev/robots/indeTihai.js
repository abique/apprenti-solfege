// Robot du défi « indeTihai » : une case trop tard, puis une case trop tôt, puis la bonne.
export default async (T, spec, level) => {
  const { tihaiStart } = await import(new URL('js/adventures/kits/inde.js', document.baseURI).href);
  for (const [i, round] of spec.rounds[level].entries()) {
    const right = tihaiStart(round);
    const wrong = i === 0 ? [right + 1, right - 1] : i === 1 && right > 0 ? [right - 1] : [];
    // La question suivante est posée quand le bouton « On essaie » attend de nouveau une case.
    await T.until(() => T.btn('On essaie')?.disabled && T.status().match(/Touche|Où commencer/), 20000);
    for (const start of [...wrong, right]) {
      T.all('button.inde-case')[start].click();
      await T.sleep(60);
      T.btn('On essaie').click();
      await T.until(() => !T.status().startsWith('On écoute'), 30000);
      const verdict = T.status();
      if (start === right ? !verdict.startsWith('Pile') : !verdict.startsWith(start < right ? 'Trop tôt' : 'Trop tard')) throw new Error(`case ${start + 1} : « ${verdict} »`);
      await T.sleep(200);
    }
  }
  await T.until(() => !document.querySelector('.dots'), 10000);
};
