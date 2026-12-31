import { beat } from "./dance.js";

export function swingAt(t, cheer, age, pot, calm) {
  const wave = calm ? 0 : pot ? Math.sin(t * 4.8) : beat(Math.max(0,Math.min(3,age)));
  const step = pot ? 0 : cheer * wave;
  return {
    step,
    roll: cheer * (pot ? 0.153 : 0.079) * wave,
    leaves: -0.064 * cheer * wave,
    bud: calm ? 0 : 0.1 * cheer * (pot ? Math.sin(t * 4.8 - 0.85) : wave),
    wave,
  };
}
export function lift(arm, s, pot, young, width, cheer, swing) {
  arm.position.set(
    s * (pot ? (0.635 + 0.36 * cheer) * width : 0.955 + cheer * 0.06),
    pot ? -0.569 + 0.68 * cheer : -0.319 + cheer * 0.45,
    pot ? (young ? 1.048 : 0.95) - 0.47 * cheer : 0.42 + cheer * 0.045
  );
  arm.rotation.y = 0;
  arm.rotation.z =
    s * ((pot ? 0.04 : -0.045) + cheer * (2.33 + 0.155 * swing * s));
  arm.rotation.x = pot ? -1.12 + cheer : -0.12;
}
