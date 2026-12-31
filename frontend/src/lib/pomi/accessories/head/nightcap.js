import { cloth, cuff } from "../cloth.js";
export default function nightcap(parent, { mesh, group, ball, young, star }) {
  const g = group(parent);
  g.position.set(0, young ? -0.02 : -0.092, -0.036);
  g.rotation.set(-0.036, 0, -0.047);
  const cap = cloth(
    [
      [0, -0.015, 0.692],
      [0, 0.144, 0.689],
      [0.019, 0.285, 0.619],
      [0.086, 0.426, 0.499],
      [0.226, 0.531, 0.381],
      [0.427, 0.603, 0.259],
      [0.64, 0.591, 0.161],
      [0.793, 0.49, 0.095],
      [0.869, 0.339, 0.047],
      [0.872, 0.272, 0],
    ],
    (u) => 2.84 * u ** 3
  );
  mesh(g, cap, 0x9281e2, 0, 0, 0);
  cuff(g, mesh, 0xfff0d8, 0.768);
  ball(g, 0xfff4e1, 0.889, 0.266, 0.022, 0.163, 0.166, 0.164);
  for (const [x, y, z, r] of [
    [-0.382, 0.238, 0.526, 0.067],
    [-0.102, 0.388, 0.514, 0.085],
    [0.183, 0.235, 0.628, 0.059],
    [0.377, 0.455, 0.351, 0.071],
    [0.55, 0.282, 0.372, 0.049],
  ]) {
    const patch = star(g, x, y, z, r, 0xffdf73);
    patch.rotation.set(-0.57, x * 0.94, 0.17, "YXZ");
  }
}
