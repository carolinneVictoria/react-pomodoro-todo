export default function sweet(parent, { group, ball }) {
  const g = group(parent);
  g.rotation.set(0.04, -0.56, -0.26);
  ball(g, 0xf43a68, 0, 0, 0.018, 0.135, 0.111, 0.078);
  for (const s of [-1, 1]) {
    ball(g, 0xff8baa, s * 0.183, 0, 0, 0.053, 0.105, 0.038).rotation.z =
      -s * 0.23;
    ball(g, 0xffdc67, s * 0.129, 0, 0.029, 0.023, 0.056, 0.038);
  }
  for (const x of [-0.051, 0.051])
    ball(g, 0xffecd7, x, 0, 0.085, 0.019, 0.091, 0.018).rotation.z = -0.29;
}
