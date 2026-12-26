import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS, OPENS, isOpen, stepDone, stepNo, NB_GIFT } from './newbie.js';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { documentElement: {} }; globalThis.location = { search: '' };
const { useState, newPlayer, starterPlot, emptyPlot, act, checkGoals, GOALS, goals } = await import('./state.js'), { PLOTS } = await import('./layout.js');

const start = () => { const s = { ...newPlayer(), nb: 0, nid: 1, chop: {}, dug: {}, town: {}, plots: PLOTS.map(emptyPlot) }; starterPlot(s, 5, 'me'); useState(s); return s; };
test('кнопки открываются к нужному шагу', () => {
  for (const [w, k] of Object.entries(OPENS)) if (k) { const n = stepNo(k); assert.ok(n > 0, w); assert.ok(!isOpen(n - 1, w)); assert.ok(isOpen(n, w)); }
  assert.ok(!isOpen(STEPS.length - 1, 'rest')); assert.ok(isOpen(undefined, 'rest'));
});
test('цели шагов совпадают со списком целей', () => {
  for (const s of STEPS) if (s.goal != null) assert.equal(GOALS[s.goal].text, s.text);
});
test('путь новичка до конца: награды один раз, цели закрыты', () => {
  const s = start(), c0 = s.coins;
  assert.equal(typeof act.nbSee(8), 'string'); assert.equal(typeof act.nbSee(1), 'string'); assert.equal(act.nbSee(0), null); assert.equal(s.nb, 1);
  assert.equal(typeof act.nbSee(0), 'string'); assert.equal(s.coins, c0 + 20);
  const b = s.plots[5].items.find(i => i.crop); b.crop.t = 0;
  act.harvest(5, b.id); assert.equal(s.nb, 2);
  act.plant(5, b.id, 'carrot'); assert.equal(s.nb, 3);
  act.sellStore(); assert.equal(s.nb, 4);
  s.coins += 1000; assert.equal(typeof act.place(5, 'bed', 1, 11, 0), 'object'); assert.equal(s.nb, 5);
  Object.assign(s.st, { place_decor: 1, chop: 1, help: 1 }); checkGoals(); assert.equal(s.nb, 8);
  const c1 = s.coins; act.nbSee(8); s.st.order = 1; checkGoals();
  assert.ok(!('nb' in s)); assert.ok(s.coins >= c1 + 40 + 100 + NB_GIFT);
  assert.ok(!goals().some(g => STEPS.some(q => q.goal != null && GOALS[q.goal] === g)));
  assert.equal(typeof act.nbSee(9), 'string');
});
test('пропустить можно, у старых игроков ничего не меняется', () => {
  const s = start(), c = s.coins; act.nbSkip(); assert.ok(!('nb' in s)); assert.equal(s.coins, c); assert.equal(typeof act.nbSkip(), 'string');
  assert.ok(!('nb' in newPlayer())); assert.ok(stepDone(STEPS[1], () => 1, 0)); assert.ok(!stepDone(STEPS[0], () => 1, 9));
});
