import assert from 'node:assert/strict';
import { test } from 'node:test';
import { eventTime, outputLag, upper } from '../js/clock.js';
import { LEAD, startTime } from '../js/audio.js';

test('retard de sortie : Chrome donne le point exact, Firefox oublie la latence dans son repère', () => {
  // Chrome : le repère dit qu'on entend 1,970 s quand l'horloge du son est à 2 s.
  assert.ok(Math.abs(outputLag({ currentTime: 2, outputLatency: 0.032 }, { contextTime: 1.97, performanceTime: 5000 }, 5000) - 0.03) < 1e-9);
  // Le repère date de 10 ms : le son a avancé d'autant.
  assert.ok(Math.abs(outputLag({ currentTime: 2, outputLatency: 0.032 }, { contextTime: 1.96, performanceTime: 4990 }, 5000) - 0.03) < 1e-9);
  // Firefox : le repère suit l'horloge du son, il faut croire la latence annoncée.
  assert.equal(outputLag({ currentTime: 2, outputLatency: 0.0234 }, { contextTime: 2, performanceTime: 5000 }, 5000), 0.0234);
  // Rien d'annoncé, ou un repère absurde : on ne corrige pas au hasard.
  assert.equal(outputLag({ currentTime: 2 }, undefined, 5000), 0);
  assert.equal(outputLag({ currentTime: 2, baseLatency: 0.01 }, { contextTime: 0, performanceTime: 1 }, 5000), 0.01);
  // Un casque sans fil très en retard reste dans des limites raisonnables.
  assert.equal(outputLag({ currentTime: 2, outputLatency: 3 }, undefined, 5000), 0.5);
});

test('horloge du son : elle avance par paquets, on garde le haut de la mesure', () => {
  const saw = Array.from({ length: 60 }, (_, i) => 10 - ((i * 7) % 20) / 1000); // en dents de scie, sur 20 ms
  assert.ok(upper(saw) > 9.994 && upper(saw) <= 10);
  assert.equal(upper([1]), 1);
});

test('heure d’un geste : celle de l’appareil, sauf si elle est absurde', () => {
  assert.equal(eventTime(990, 1000), 990);
  assert.equal(eventTime(0, 1000), 1000); // pas d'heure
  assert.equal(eventTime(1200, 1000), 1000); // dans le futur
  assert.equal(eventTime(100, 1000), 1000); // trop vieux
});

test('départ d’un son : un geste n’attend pas, une mélodie garde son avance', () => {
  globalThis.window = { AudioContext: undefined };
  const node = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : node()), apply: () => node(), set: () => true });
  globalThis.window.AudioContext = function () { return { currentTime: 1, state: 'running', sampleRate: 100, destination: {}, createBuffer: () => ({ getChannelData: () => new Float32Array(200) }), createDynamicsCompressor: node, createGain: node, createConvolver: node, createWaveShaper: node, createConstantSource: node }; };
  assert.equal(startTime(undefined), 1);
  assert.equal(startTime(0), 1 + LEAD);
  assert.equal(startTime(0.5), 1.5 + LEAD);
  delete globalThis.window;
});
