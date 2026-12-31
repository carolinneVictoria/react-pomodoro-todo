import { cheeks } from "../details.js";
export default function drops(parent, kit) {
  const { ball } = kit;
  cheeks(parent, kit, (g, s) => {
    for (const [x, y, r] of [
      [0.038, -0.005, 0.087],
      [-0.103, 0.016, 0.049],
    ]) {
      const drop = ball(
        g,
        0x55caf2,
        s * x,
        y,
        0.028,
        r,
        r * 1.25,
        r * 0.63,
        0.29
      );
      const p = drop.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const v = p.getY(i);
        p.setX(i, p.getX(i) * (1 - 0.46 * v));
        p.setY(i, v + 0.31 * v * v);
      }
      drop.geometry.computeVertexNormals();
      ball(
        g,
        0xe9ffff,
        s * x - 0.028,
        y + 0.017,
        0.028 + r * 0.58,
        0.018,
        0.026,
        0.008
      );
    }
  });
}
