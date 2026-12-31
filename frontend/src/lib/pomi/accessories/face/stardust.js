export default function stardust(parent, { star, ball, young }) {
  for (const s of [-1, 1]) {
    const jewel = star(
      parent,
      s * 0.573,
      -0.178,
      young ? -0.158 : -0.15,
      0.111,
      0xffd344
    );
    jewel.rotation.set(0.13, s * 0.56, -s * 0.24);
    for (const [x, y, z, r] of [
      [0.703, -0.107, -0.277, 0.033],
      [0.692, -0.237, -0.28, 0.021],
      [0.445, -0.247, -0.101, 0.025],
    ]) {
      ball(parent, 0xffefb8, s * x, y, z - (young ? 0.035 : 0), r, r, r, 0.14);
    }
  }
}
