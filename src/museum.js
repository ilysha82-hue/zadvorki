// Музей посёлка: залы и экспонаты. Общие правила браузера и сервера (без three).
// S.mz = { got: { вид: когда попал }, done: [залы, за которые получен подарок] }; созвездия и кубки попадают сами.
import { CONSTS } from './data.js';

export const HALLS = {
  river: { name: 'Река', icon: '🐟', give: true, k: ['crucian', 'perch', 'pike', 'goldfish'], prize: 'aquarium' },
  mine: { name: 'Недра', icon: '⛏️', give: true, k: ['copperore', 'ironore', 'goldore', 'emerald', 'amber', 'ammonite'], prize: 'geode' },
  forest: { name: 'Лес', icon: '🍄', give: true, k: ['chanterelle', 'bolete', 'porcini', 'wildberry', 'blueberry', 'cranberry', 'cone', 'oyster', 'glowcap'], prize: 'shroomlamp' },
  sky: { name: 'Небо', icon: '✨', k: Object.keys(CONSTS), prize: 'skyglobe' },
  night: { name: 'Ночные гости', icon: '🌙', k: ['hedgehog', 'fox', 'owl'], prize: 'owlclock' },
  fair: { name: 'Ярмарка', icon: '🏆', k: ['cupsilver', 'cupgold', 'cupbronze'], prize: 'rosettes' },
};
export const RARE = new Set(['goldfish', 'amber', 'ammonite', 'glowcap', 'porcini', 'oyster', 'emerald']);
const HINT = { goldfish: 'Изредка клюёт в реке', amber: 'Попадается в простой земле шахты', ammonite: 'Попадается в простой земле шахты', glowcap: 'Изредка растёт в лесу', cranberry: 'Растёт в лесу зимой', cone: 'Растёт в лесу зимой', oyster: 'Растёт в лесу зимой' };
const WHERE = { river: 'Клюёт в реке', mine: 'Добывается в шахте', forest: 'Растёт в лесу летом', sky: 'Видно из обсерватории ночью', night: 'Приходит ночью во двор', fair: 'Приз ярмарки' };
export const hallOf = k => Object.keys(HALLS).find(h => HALLS[h].k.includes(k));
export const hintOf = k => HINT[k] || WHERE[hallOf(k)];
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
export const hasEx = (S, k) => { const h = hallOf(k); return h === 'sky' ? !!S.cons?.includes(k) : h === 'fair' ? !!S.won?.[k] : own(S.mz?.got, k) || (h === 'night' && !!S.nt?.got?.includes(k)); };
export const hallHave = (S, h) => HALLS[h].k.filter(k => hasEx(S, k)).length;
export const hallFull = (S, h) => hallHave(S, h) === HALLS[h].k.length;
