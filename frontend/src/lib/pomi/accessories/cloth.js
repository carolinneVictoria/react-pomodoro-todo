import { CatmullRomCurve3, LatheGeometry, Vector2, Vector3 } from "three";

// Horizontal rings, sampled along the sewn profile from hem to crown.
// Tilt each section about its own center so the tip can hang down.
export function cloth(points, tilt = () => 0, pleats = 0) {
  const path = new CatmullRomCurve3(points.map((v) => new Vector3(...v)));
  const rings = path.getPoints(32);
  const geo = new LatheGeometry(
    rings.map((v) => new Vector2(v.z, v.y)),
    48
  );
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const j = i % rings.length,
      u = j / 32,
      center = rings[j];
    const a = tilt(u),
      theta = (2 * Math.PI * Math.floor(i / rings.length)) / 48;
    const fold = 1 + pleats * Math.cos(8 * theta) * Math.sin(Math.PI * u) ** 2;
    const x = p.getX(i) * fold;
    p.setXYZ(
      i,
      center.x + x * Math.cos(a),
      center.y - x * Math.sin(a),
      p.getZ(i) * fold
    );
  }
  geo.computeVertexNormals();
  const n = geo.attributes.normal;
  for (let i = 0; i < rings.length; i++) {
    const end = p.count - rings.length + i;
    const avg = new Vector3()
      .fromBufferAttribute(n, i)
      .add(new Vector3().fromBufferAttribute(n, end))
      .normalize();
    for (const k of [i, end]) n.setXYZ(k, avg.x, avg.y, avg.z);
  }
  return geo;
}

export function cuff(parent, mesh, color, r) {
  mesh(
    parent,
    cloth([
      [0, -0.065, r - 0.13],
      [0, -0.084, r - 0.042],
      [0, -0.05, r],
      [0, 0.054, r + 0.005],
      [0, 0.12, r - 0.023],
      [0, 0.139, r - 0.094],
      [0, 0.1, r - 0.14],
    ]),
    color,
    0,
    0,
    0
  );
}
