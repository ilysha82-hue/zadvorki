// Пожарная часть и больница: когда и у кого горит крыша, кто сегодня заболел. Считается из часов — одно у всех.
import { NEIGHBORS } from './data.js';
import { rnd } from './treasure.js';

export const FIRE_NEED = 16, FIRE_LEN = 8 * 60e3, FIRE_EVERY = 20 * 60e3, FIRE_PAY = 12, FIRE_THANKS = 150;
// пожар: s — номер, from…to — когда горит, w — чей дом
export function fireAt(t) {
  const s = Math.floor(t / FIRE_EVERY), from = s * FIRE_EVERY + Math.floor(rnd(s, 91) * (FIRE_EVERY - FIRE_LEN)); return { s, from, to: from + FIRE_LEN, w: Math.floor(rnd(s, 92) * NEIGHBORS.length), on: t >= from && t < from + FIRE_LEN };
}
const HERB = ['chanterelle', 'bolete', 'wildberry', 'blueberry'], COLD = ['cranberry', 'cone'];
const ILL = [['Простуда', '🤧'], ['Кашель', '😷'], ['Жар', '🤒'], ['Болит голова', '🤕'], ['Болит живот', '🤢']];
export const ILLS = ILL.map(q => q[0]);
// больной на день d: w — кто, ill — чем, need — что нужно для отвара
export function patientOf(uid, d, winter) {
  const H = winter ? COLD : HERB, a = Math.floor(rnd(uid, d, 94) * H.length), b = (a + 1 + Math.floor(rnd(uid, d, 95) * (H.length - 1))) % H.length;
  return { w: Math.floor(rnd(uid, d, 93) * NEIGHBORS.length), ill: ILL[Math.floor(rnd(uid, d, 96) * ILL.length)], need: [[H[a], 2 + Math.floor(rnd(uid, d, 97) * 3)], [H[b], 1 + Math.floor(rnd(uid, d, 98) * 3)], ['hive', 1]] };
}
