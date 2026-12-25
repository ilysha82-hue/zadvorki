import test from 'node:test';
import assert from 'node:assert/strict';
import { LIFE, planAt, darkAt } from './village.js';
import { NEIGHBORS } from './data.js';
import { DAY, hourAt } from './weather.js';

test('распорядок есть у каждого жителя: утром работа, ночью сон и тёмные окна', () => {
  assert.deepEqual(Object.keys(LIFE).sort(), NEIGHBORS.map(n => n.id).sort());
  const seen = new Set(), D0 = 990000 * DAY;
  for (const { id } of NEIGHBORS) for (let q = 0; q < 40 * 200; q++) {
    const ms = D0 + q * DAY / 200, h = hourAt(ms), p = planAt(id, ms, q % 2 > 0); seen.add(p.k);
    if (h > 0 && h < 5) { assert.equal(p.k, 'sleep'); assert.ok(darkAt(id, ms)); }
    if (h > 9 && h < 11.9) assert.ok(['job', 'home'].includes(p.k), p.k);
    if (h > 7 && h < 21) { assert.ok(!darkAt(id, ms)); assert.notEqual(p.k, h > 7.3 && h < 21 ? 'sleep' : ''); }
    if (p.k === 'dog') assert.ok(LIFE[id].dog != null);
  }
  for (const k of ['job', 'home', 'yard', 'sleep', 'dog', 'shop', 'museum', 'bench', 'visit', 'market', 'fair']) assert.ok(seen.has(k), k);
});
