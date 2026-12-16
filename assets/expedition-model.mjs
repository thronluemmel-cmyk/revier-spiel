// Movement and sight-line rules shared by the 3D view and regression tests.
export const SIZE = 212;
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export function walkable(state, x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || x < .2 || z < .2 || x >= SIZE - .2 || z >= SIZE - .2) return false;
  if (globalThis.RevierCabin?.blocks(state,x,z)||globalThis.RevierHighseat?.blocks(state,x,z)||globalThis.RevierWorkshop?.blocks(state,x,z)||globalThis.RevierDogs?.blocks(state,x,z)||globalThis.RevierHomestead?.blocks(state,x,z)) return false;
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
export function personInLine(people, origin, target, safetyRadius) {
  return people.some(p => distanceToSegment({x: p.x, z: p.y}, origin, target) <= safetyRadius + 1e-9);
}

// Dragging follows the finger; zoom reduces angular motion for precise aiming.
export const ZOOMS = [1, 2, 4];
export const EYE_HEIGHT = .75;
export function changeLook(yaw, pitch, dx, dy, zoom = 1) {
  return {yaw: yaw + dx * .0045 / zoom, pitch: clamp(pitch - dy * .0035 / zoom, -1.25, 1.25)};
}
export function lookDirection(yaw, pitch) {
  const horizontal = Math.cos(pitch);
  return {x: Math.sin(yaw) * horizontal, y: Math.sin(pitch), z: -Math.cos(yaw) * horizontal};
}
export function cameraRig(position, yaw, pitch, perspective = 'first', groundHeight = 0) {
  const eye = {x: position.x, y: EYE_HEIGHT + groundHeight, z: position.z};
  const direction = lookDirection(yaw, pitch), third = perspective === 'third';
  // The shoulder view keeps the figure below/left of the reticle.
  return {eye,
    position: third ? {x: eye.x - direction.x * 2.2 + Math.cos(yaw) * .38,
      y: eye.y - direction.y * 2.2 + .32, z: eye.z - direction.z * 2.2 + Math.sin(yaw) * .38} : {...eye},
    target: {x: eye.x + direction.x * (third ? 6 : 1), y: eye.y + direction.y * (third ? 6 : 1), z: eye.z + direction.z * (third ? 6 : 1)}};
}
export function zoomFov(zoom, base = 62) {
  return 2 * Math.atan(Math.tan(base * Math.PI / 360) / zoom) * 180 / Math.PI;
}

// One finger drives forward/back and turns; a small neutral zone prevents drift.
export function joystickDrive(yaw, x, forward, seconds, zoom = 1, mode = 'turn') {
  const axis = value => Math.abs(value) <= .12 ? 0 : Math.sign(value) * (Math.min(1, Math.abs(value)) - .12) / .88;
  return {yaw: mode === 'strafe' ? yaw : yaw + axis(x) * 1.9 * seconds / zoom,
    forward: axis(forward), strafe: mode === 'strafe' ? axis(x) : 0};
}
