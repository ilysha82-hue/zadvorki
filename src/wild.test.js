import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const { wildNow, WILD } = await import('./wild.js'), { RES } = await import('./data.js'), { choppable } = await import('./state.js'), { SLOT } = await import('./weather.js');

test('лесные находки: только у деревьев, по сезону, редкое попадается', () => {
  for (const [base, no] of [[Date.UTC(2027, 5, 10), ['cone', 'cranberry', 'oyster']], [Date.UTC(2026, 11, 25), ['chanterelle', 'bolete', 'porcini', 'wildberry', 'blueberry']]]) {
    const seen = {}; let n = 0;
    for (let s = 0; s < 300; s++) for (const [i, o] of wildNow(base + s * SLOT * 5)) { assert.ok(choppable(i) && RES[o.k] && WILD[o.k] && o.n >= 1 && o.n <= 3); seen[o.k] = (seen[o.k] || 0) + 1; n++; }
    for (const k of no) assert.ok(!seen[k], k);
    assert.ok(n / 300 > 120 && (seen.porcini || seen.oyster) / n < .09, JSON.stringify(seen));
  }
});
