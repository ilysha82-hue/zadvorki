import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const { cleanDo, DOING } = await import('./doing.js'), En = await import('./lang-en.js');
const EN = En.default || En.EN || Object.values(En)[0];

test('занятие проходит проверку, лишнее отбрасывается', () => {
  assert.deepEqual(cleanDo({ k: 'chop', n: 3, r: 1.5, evil: '<b>' }), { k: 'chop', n: 3, r: 1.5 });
  assert.deepEqual(cleanDo({ k: 'fish', n: 1, x: 5, z: 70, p: 2, f: 'pike' }), { k: 'fish', n: 1, x: 5, z: 70, p: 2, f: 'pike' });
  assert.deepEqual(cleanDo({ k: 'sit', n: 1, pi: 3, id: 317, s: 1, v: 'sit' }), { k: 'sit', n: 1, pi: 3, id: 317, s: 1, v: 'sit' });
  assert.deepEqual(cleanDo({ k: 'home', n: 1 }), { k: 'home', n: 1 });
  for (const b of [null, 5, 'chop', [], { k: 'constructor', n: 1 }, { k: 'chop', r: 1 }, { k: 'chop', n: 1 }, { k: 'chop', n: 1, r: 'x' }, { k: 'chop', n: 1, r: NaN }, { k: 'fish', n: 1, x: 1e9, z: 0, p: 0 }, { k: 'fish', n: 1, x: 1, z: 0, p: 2, f: 'toString' }, { k: 'fish', n: 1, x: 1, z: 0, p: 3 }, { k: 'sit', n: 1, pi: -1, id: 1, s: 0, v: 'sit' }, { k: 'sit', n: 1, pi: 1, id: 1, s: 0, v: 'fly' }, { k: 'fest', n: 1, v: 'x' }]) assert.equal(cleanDo(b), null, JSON.stringify(b));
});
test('занятия переведены', () => { for (const [k, [i, n]] of Object.entries(DOING)) assert.ok(i && EN[n], k); });
