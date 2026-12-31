export default function plaster(parent, { ball, group }) {
  const g = group(parent);
  g.rotation.z = 0.126;
  g.position.set(0, -0.032, 0.014);
  ball(g, 0xf6ac70, 0, 0, 0, 0.204, 0.075, 0.034);
  ball(g, 0xffd99f, 0, 0, 0.028, 0.081, 0.071, 0.015);
  for (const s of [-1, 1])
    for (const a of [-1, 1])
      ball(g, 0xb45d3a, 0.13 * s, 0.022 * a, 0.027, 0.009, 0.009, 0.007);
}
