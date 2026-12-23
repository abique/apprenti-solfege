import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fr } from '../js/ui.js';

test('la ponctuation française ne reste jamais seule à la ligne', () => {
  assert.equal(fr('Bravo ! On dit « oui » : ça va ?'), 'Bravo\u00a0! On dit «\u00a0oui\u00a0»\u00a0: ça va\u00a0?');
  assert.equal(fr('Do, ré, mi'), 'Do, ré, mi');
  assert.equal(fr(12), '12');
});
