export default function cookie(parent, { ball, group, young }) {
  const g = group(parent);
  g.position.set(0.134, -0.083, young ? -0.022 : -0.043);
  g.rotation.set(0.04, 0.19, 0.27);
  ball(g, 0xae5528, 0, 0, 0, 0.161, 0.162, 0.052);
  ball(g, 0xffbf68, 0, 0.008, 0.021, 0.152, 0.152, 0.049);
  for (const [x, y] of [
    [-0.084, 0.062],
    [0.045, 0.086],
    [0.01, -0.01],
    [-0.074, -0.062],
    [0.08, -0.07],
  ])
    ball(g, 0x713734, x, y, 0.058, 0.026, 0.024, 0.014);
}
