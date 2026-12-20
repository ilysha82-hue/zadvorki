import test from 'node:test';
import assert from 'node:assert/strict';
import { WEATHER, WET, SLOT, DAY, weatherAt, wetBonus, hourAt, isNight } from './weather.js';

const SUMMER = Date.UTC(2027, 5, 10), WINTER = Date.UTC(2026, 11, 25);
test('прибавка от дождя равна посчитанной по секундам', () => {
  for (const base of [SUMMER, WINTER]) for (let i = 0; i < 12; i++) {
    const a = base + i * 777777, b = a + 400000 + i * 333333; let s = 0;
    for (let t = a; t < b; t += 1000) if (WEATHER[weatherAt(t)].wet) s += 1000 * (WET - 1);
    assert.ok(Math.abs(wetBonus(a, b) - s) < 1500, `${wetBonus(a, b)} / ${s}`);
  }
  assert.equal(wetBonus(SUMMER, SUMMER - 5), 0);
});
test('летом дождь, зимой снег, времени суток хватает', () => {
  const seen = base => { const k = new Set(); for (let i = 0; i < 2000; i++) k.add(weatherAt(base + i * SLOT)); return k; };
  const s = seen(SUMMER); assert.ok(s.has('rain') && s.has('storm') && s.has('fog') && !s.has('snow'));
  const w = new Set(); for (let i = 0; i < 2000; i++) w.add(weatherAt(WINTER + i * SLOT)); assert.ok(w.has('snow') && w.has('blizzard') && !w.has('rain'));
  let n = 0; for (let i = 0; i < 1000; i++) { const h = hourAt(SUMMER + i * DAY / 1000); assert.ok(h >= 0 && h < 24); if (isNight(SUMMER + i * DAY / 1000)) n++; }
  assert.equal(n, 300);
});
