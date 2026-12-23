// Robot du défi « pirateBouteille » : à chaque bouteille, une fausse lettre, « Effacer », un mot faux jusqu'au bout, puis le bon.
// Il écrit une fois au doigt, une fois au clavier. Il lit le mot dans la consigne, ou dans ce que la bouteille a chanté.
import { WORDS, STEP_OF } from '../../js/adventures/kits/pirates.js';

const CLASSES = [0, 2, 4, 5, 7, 9, 11];
export default async (T, spec, level) => {
  for (const [round, plan] of spec.rounds[level].entries()) {
    const from = T.played.length;
    const asks = plan.way === 'ecrire' ? /écris « (.+?) »/ : plan.ear ? /Pas de portée/ : /Que dit la bouteille/;
    if (!await T.until(() => asks.test(T.status()), 12000)) throw new Error(`bouteille ${round + 1} : pas de consigne`);
    await T.sleep(plan.way === 'ecrire' ? 300 : 3400);
    let word;
    if (plan.way === 'ecrire') {
      const shown = T.status().match(asks)[1];
      word = Object.values(WORDS).find((w) => w.word === shown);
    } else {
      const heard = T.played.slice(from).filter((n) => n.name === 'concertina' && !n.quiet).map((n) => n.midi % 12);
      word = plan.from.map((id) => WORDS[id]).find((w) => w.letters.length === heard.length && w.letters.every((l, i) => CLASSES[STEP_OF[l]] === heard[i]));
    }
    if (!word) throw new Error(`bouteille ${round + 1} : mot introuvable`);
    const press = async (l, byKey) => { if (byKey) T.key(`Key${l}`, l.toLowerCase()); else document.querySelector(`.pirate-touches [data-lettre="${l}"]`).click(); await T.sleep(180); };
    const start = plan.ear ? 1 : 0;
    const free = () => T.until(() => document.querySelector('.pirate-case.prochaine'), 6000);
    // Une faute effacée à temps, puis un mot dont la dernière lettre est fausse.
    await press(word.letters[start] === 'A' ? 'B' : 'A', false);
    T.btn('⌫ Effacer').click();
    await T.sleep(200);
    const last = word.letters.at(-1);
    for (const l of [...word.letters.slice(start, -1), last === 'D' ? 'B' : 'D']) await press(l, round % 2);
    await T.sleep(1700);
    if (!await free()) throw new Error(`${word.word} : la case fausse ne se rouvre pas`);
    if (T.all('.pirate-case.juste').length !== word.letters.length - 1) throw new Error(`${word.word} : les bonnes lettres devraient rester`);
    await press(last, !(round % 2));
    await T.until(() => T.status().includes('✨'), 5000);
  }
  await T.until(() => !document.querySelector('.dots'), 15000);
};
