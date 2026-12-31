import { LatheGeometry, Vector2 } from "three";
export default function ghost(parent, { mesh, ball, group, line, young }) {
  const g = group(parent);
  g.position.set(
    young ? -0.078 : -0.13,
    young ? 0.122 : 0.151,
    young ? -0.121 : -0.142
  );
  g.rotation.set(-0.21, 0.343, -0.25);
  const white = 0xfff5df,
    ink = 0x453052;
  // The rim flares out before folding back under the ghost.
  const profile = [
    [0, -0.182],
    [0.16, -0.182],
    [0.205, -0.207],
    [0.235, -0.19],
    [0.244, -0.155],
    [0.218, -0.085],
    [0.211, 0.052],
    [0.196, 0.148],
    [0.162, 0.215],
    [0.111, 0.263],
    [0.055, 0.286],
    [0, 0.293],
  ];
  const geo = new LatheGeometry(
    profile.map((pt) => new Vector2(...pt)),
    48
  );
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const hem = Math.max(0, -y / 0.207) * Math.min(1, Math.hypot(x, z) / 0.2);
    p.setXYZ(i, x, y + 0.044 * hem * Math.cos(6 * Math.atan2(x, z)), z * 0.88);
  }
  geo.computeVertexNormals();
  mesh(g, geo, white, 0, 0, 0);
  for (const s of [-1, 1]) {
    ball(g, white, s * 0.224, 0.011, 0, 0.067, 0.117, 0.072).rotation.z =
      -s * 1.01;
    ball(g, ink, s * 0.075, 0.082, 0.18, 0.024, 0.037, 0.018);
    ball(g, 0xff91a0, s * 0.122, 0.027, 0.154, 0.036, 0.021, 0.015);
  }
  line(
    g,
    ink,
    0.012,
    [-0.034, 0.042, 0.185],
    [0, 0.021, 0.188],
    [0.034, 0.042, 0.185]
  );
}
