import { hoop } from "../details.js";
export default function donut(parent, { ball, mesh, young, group }) {
  const g = group(parent);
  g.position.set(0, young ? 0.136 : 0.066, 0);
  g.rotation.z = -0.096;
  hoop(g, mesh, 0xeb9440, 0.491, 0.213, 0);
  const glaze = hoop(g, mesh, 0xf467a2, 0.496, 0.206, 0.081);
  const p = glaze.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getY(i), p.getX(i));
    p.setZ(i, p.getZ(i) + 0.043 * Math.cos(a * 9));
  }
  glaze.geometry.computeVertexNormals();
  for (let i = 0; i < 24; i++) {
    const a = (2 * Math.PI * i) / 24,
      r = i % 2 ? 0.629 : 0.684;
    const sprinkle = ball(
      g,
      [0xffeb99, 0x80e6df, 0xfffaf0, 0x934185][i % 4],
      r * Math.sin(a),
      i % 2 ? 0.236 : 0.15,
      r * Math.cos(a),
      0.055,
      0.022,
      0.023
    );
    sprinkle.rotation.set(0, a, (i % 3) - 0.9, "YXZ");
  }
}
