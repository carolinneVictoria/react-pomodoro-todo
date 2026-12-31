import { LatheGeometry, Vector2 } from "three";

export default function fangs(parent, { line, mesh, ball, young }) {
  const z = young ? -0.032 : -0.049;
  const ink = 0x542436;
  // One smile arc follows the cheek. Seat the broad end under its lower edge.
  const arc = (x) => [x, 1.94 * x * x - 0.059, z + 0.031 - 0.52 * x * x];
  const end = 0.166;
  line(
    parent,
    ink,
    0.018,
    ...Array.from({ length: 9 }, (_, i) => arc(((i - 4) * end) / 4))
  );
  for (const side of [-1, 1]) {
    ball(parent, ink, ...arc(side * end), 0.018, 0.018, 0.018);
    const tooth = new LatheGeometry(
      [
        [0, -0.1],
        [0.011, -0.097],
        [0.023, -0.079],
        [0.038, -0.04],
        [0.043, -0.012],
        [0.038, 0],
        [0, 0.004],
      ].map(([r, y]) => new Vector2(r, y)),
      20
    );
    // Curve the tips inward without moving the contact edge.
    const points = tooth.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const u = points.getY(i) / 0.1;
      points.setX(i, points.getX(i) - side * 0.041 * u * u);
    }
    tooth.computeVertexNormals();
    const [x, y, depth] = arc(side * 0.098);
    const fang = mesh(parent, tooth, 0xfff7de, x, y - 0.006, depth - 0.014);
    fang.scale.z = 0.52;
    fang.rotation.set(-0.03, side * 0.12, side * 0.3);
  }
}
