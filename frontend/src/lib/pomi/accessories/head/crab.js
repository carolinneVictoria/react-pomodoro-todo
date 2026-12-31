import { tinyFace } from "../details.js";
export default function crab(parent, kit) {
  const { ball, line, group, young } = kit;
  const g = group(parent);
  g.position.set(0, young ? 0.199 : 0.118, 0.316);
  const orange = 0xfe6243;
  ball(g, orange, 0, 0.03, 0, 0.315, 0.193, 0.192);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      ball(
        g,
        0xe94c35,
        s * (0.185 + i * 0.046),
        -0.095,
        0.124 - i * 0.093,
        0.046,
        0.093,
        0.041
      ).rotation.z = s * 0.63;
    line(
      g,
      0xc64132,
      0.034,
      [s * 0.22, 0, 0],
      [s * 0.353, 0.022, 0],
      [s * 0.406, 0.119, 0.018]
    );
    ball(g, orange, s * 0.432, 0.152, 0.027, 0.128, 0.119, 0.094);
    for (const a of [-1, 1])
      ball(
        g,
        orange,
        s * (0.448 + a * 0.068),
        0.226,
        0.025,
        0.048,
        0.097,
        0.068
      ).rotation.z = -a * s * 0.396;
  }
  tinyFace(g, kit, 0.187);
}
