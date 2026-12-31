export default function honeybee(parent, { group, ball, line, young }) {
  const bee = group(parent);
  bee.position.set(
    young ? -0.09 : -0.14,
    young ? 0.054 : 0.075,
    young ? -0.111 : -0.121
  );
  bee.rotation.set(-0.29, 0.48, -0.21);
  const ink = 0x60322a;
  for (const side of [-1, 1]) {
    const wing = ball(
      bee,
      0xd4f5ff,
      side * 0.187,
      0.136,
      -0.045,
      0.111,
      0.177,
      0.052,
      0.16
    );
    wing.rotation.z = -side * 0.66;
    line(
      bee,
      ink,
      0.012,
      [side * 0.058, 0.129, 0.06],
      [side * 0.08, 0.2, 0.076],
      [side * 0.112, 0.247, 0.075]
    );
    ball(bee, ink, side * 0.112, 0.247, 0.075, 0.026, 0.026, 0.026);
  }
  ball(bee, 0xffb628, 0, 0, -0.073, 0.19, 0.176, 0.226);
  ball(bee, ink, 0, 0, -0.027, 0.198, 0.185, 0.131);
  ball(bee, 0xffcf41, 0, 0, 0.069, 0.198, 0.181, 0.156);
  for (const side of [-1, 1]) {
    ball(bee, ink, side * 0.072, 0.018, 0.213, 0.023, 0.03, 0.021);
    ball(bee, 0xff8773, side * 0.12, -0.03, 0.188, 0.034, 0.02, 0.014);
  }
  line(
    bee,
    ink,
    0.009,
    [-0.032, -0.024, 0.222],
    [0, -0.04, 0.222],
    [0.032, -0.024, 0.222]
  );
}
