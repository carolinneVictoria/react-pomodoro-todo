import * as T from "three";
export default function crown(g, { ball, mesh, rose, gold }) {
  // A continuous hollow crown with a lower valley facing the camera.
  const pos = [],
    idx = [],
    steps = 96,
    peaks = 6;
  for (let i = 0; i < steps; i++) {
    const a = (i * 2 * Math.PI) / steps,
      u = (0.5 - 0.5 * Math.cos(peaks * a)) ** 1.55;
    const rows = [
      [0.392, 0.11],
      [0.437, 0.11],
      [0.464, 0.269],
      [0.49 + 0.058 * u, 0.344 + 0.234 * u],
      [0.435 + 0.058 * u, 0.344 + 0.234 * u],
      [0.403, 0.269],
    ];
    for (const [r, y] of rows) pos.push(r * Math.sin(a), y, r * Math.cos(a));
    for (let j = 0; j < 6; j++) {
      const a = i * 6 + j,
        b = ((i + 1) % steps) * 6 + j,
        c = i * 6 + ((j + 1) % 6),
        d = ((i + 1) % steps) * 6 + ((j + 1) % 6);
      idx.push(a, b, c, b, d, c);
    }
  }
  const ring = new T.BufferGeometry();
  ring.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  ring.setIndex(idx);
  ring.computeVertexNormals();
  mesh(g, ring, gold, 0, 0, 0, 0.05);
  mesh(
    g,
    new T.TorusGeometry(0.44, 0.033, 10, 56),
    0xffce54,
    0,
    0.143,
    0,
  ).rotation.x = 1.57;
  for (let i = 0; i < peaks; i++) {
    let a = ((i + 0.5) * Math.PI * 2) / peaks;
    ball(
      g,
      0xffdb64,
      0.52 * Math.sin(a),
      0.573,
      0.52 * Math.cos(a),
      0.058,
      0.058,
      0.058,
    );
  }
  ball(g, rose, 0, 0.243, 0.478, 0.078, 0.083, 0.045);
}
