// Movement and sight-line rules shared by the 3D view and regression tests.
export const SIZE = 212;
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export function walkable(state, x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || x < .2 || z < .2 || x >= SIZE - .2 || z >= SIZE - .2) return false;
  const tile = state.tiles[Math.floor(z) * SIZE + Math.floor(x)];
  if (tile === 'water' || tile === 'mountain') return false;
  if (tile === 'deciduous' || tile === 'conifer') {
    if (Math.hypot(x - Math.floor(x) - .5, z - Math.floor(z) - .5) < .24) return false;
  }
  return true;
}
export function move(state, position, dx, dz) {
  // Substeps prevent crossing a water tile even after a slow frame.
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .12));
  let x = position.x, z = position.z;
  for (let i = 0; i < steps; i++) {
    if (walkable(state, x + dx / steps, z)) x += dx / steps;
    if (walkable(state, x, z + dz / steps)) z += dz / steps;
  }
  return {x, z};
}
export function spawn(state, preferred = {x: 106.3, z: 106.3}) {
  const x = clamp(Number.isFinite(preferred.x) ? preferred.x : 106.3, .3, SIZE - .3);
  const z = clamp(Number.isFinite(preferred.z) ? preferred.z : 106.3, .3, SIZE - .3);
  if (walkable(state, x, z)) return {x, z};
  for (let radius = 0; radius < SIZE; radius++) {
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
      const p = {x: Math.floor(x) + dx + .28, z: Math.floor(z) + dy + .28};
      if (walkable(state, p.x, p.z)) return p;
    }
  }
  return null;
}
export function distanceToSegment(p, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const length = dx * dx + dz * dz;
  const t = length ? clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / length, 0, 1) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz);
}
export function personInLine(people, origin, target) {
  return people.some(p => distanceToSegment({x: p.x, z: p.y}, origin, target) <= 10);
}
