export default function muzzle(parent, { ball, line, young }) {
  const ink = 0x562c26;
  const z = young ? -0.054 : -0.074;
  ball(parent, 0xffdea9, 0, -0.008, z, 0.215, 0.151, 0.105);
  ball(parent, ink, 0, 0.037, z + 0.103, 0.077, 0.05, 0.036, 0.15);
  ball(parent, 0xffedcb, -0.021, 0.053, z + 0.134, 0.015, 0.009, 0.005);
  for (const side of [-1, 1]) {
    line(
      parent,
      ink,
      0.011,
      [0, 0.012, z + 0.109],
      [0, -0.02, z + 0.109],
      [side * 0.046, -0.052, z + 0.104],
      [side * 0.089, -0.025, z + 0.096]
    );
    ball(parent, ink, side * 0.089, -0.025, z + 0.096, 0.011, 0.011, 0.011);
  }
}
