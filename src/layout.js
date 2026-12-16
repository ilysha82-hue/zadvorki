export const CELL = 1.2;
export const COLS = 8;
export const ROWS = 14;
export const WIDTH = 11;
export const DEPTH = 19;
export const centers = Array.from({ length: 12 }, (_, i) => ({ x: (i % 4 - 1.5) * 11.6, z: (Math.floor(i / 4) - 1) * 24 }));
export function footprint(type, rotation = 0) {
  const [w, d] = type === 'house' ? [4, 4] : type === 'garage' ? [3, 3] : ['tree','pine','birch'].includes(type) ? [2, 2] : [1, 1];
  return rotation % 2 ? [d, w] : [w, d];
}
export function covers(item, x, z) {
  const [w, d] = footprint(item.type, item.r);
  return x >= item.x && x < item.x + w && z >= item.z && z < item.z + d;
}
export function canPlace(items, item) {
  const [w, d] = footprint(item.type, item.r);
  if (item.x < 0 || item.z < 0 || item.x + w > COLS || item.z + d > ROWS) return false;
  return !items.some(other => {
    const [ow, od] = footprint(other.type, other.r);
    return item.x < other.x + ow && item.x + w > other.x && item.z < other.z + od && item.z + d > other.z;
  });
}
export function position(item) {
  const [w, d] = footprint(item.type, item.r);
  return { x: -COLS * CELL / 2 + (item.x + w / 2) * CELL, z: -ROWS * CELL / 2 + (item.z + d / 2) * CELL };
}
