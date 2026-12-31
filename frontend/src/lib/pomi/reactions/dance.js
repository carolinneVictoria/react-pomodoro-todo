// Shift onto one planted foot, tap the other diagonally and bring it home.
// One half-wave per foot. Both feet rest at every change of support.
export function beat(seconds) {
  return Math.sin(2 * Math.PI * seconds);
}

export function apply(p, { w, clock, seconds, pot, calm }) {
  const sway = w * (pot ? Math.sin(clock * 4.6) : calm ? 0 : beat(seconds));
  p.step = pot ? 0 : sway;
  p.roll = sway * (pot ? 0.16 : 0.081);
  p.leaves = sway * 0.069;
  p.bud = 0.13 * sway;
  p.raise = 0.53 * Math.abs(sway);
}

export function tapFeet(feet, sway) {
  feet.forEach((foot, i) => {
    const side = i ? 1 : -1;
    const swing = Math.max(0, side * sway);
    const tap = swing * swing;
    if (!tap) return;
    const lift = 0.062 * 4 * tap * (1 - tap) + 0.012 * tap;
    foot.position.x += side * 0.09 * tap;
    foot.position.z += 0.185 * tap;
    foot.position.y += lift;
    foot.rotation.y += side * 0.29 * tap;
    foot.rotation.x = -0.095 * tap;
    foot.userData.lift = lift;
  });
}
