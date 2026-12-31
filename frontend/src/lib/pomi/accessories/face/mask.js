import * as T from "three";
export default function mask(face, { ball, line, mesh }) {
  const shell = new T.Shape();
  shell.moveTo(0, 0.465);
  shell.bezierCurveTo(0.54, 0.465, 0.79, 0.255, 0.695, -0.09);
  shell.bezierCurveTo(0.59, -0.46, 0.32, -0.6, 0, -0.6);
  shell.bezierCurveTo(-0.32, -0.6, -0.59, -0.46, -0.695, -0.09);
  shell.bezierCurveTo(-0.79, 0.255, -0.54, 0.465, 0, 0.465);
  for (const s of [-1, 1]) {
    const socket = new T.Path();
    socket.absellipse(s * 0.355, 0.075, 0.216, 0.182, 0, Math.PI * 2);
    shell.holes.push(socket);
    line(
      face,
      0x523339,
      0.055,
      [s * 0.63, 0.08, 0.83],
      [s * 0.84, 0.08, 0.62],
      [s * 0.99, 0.08, 0.27],
    );
  }
  const geo = new T.ExtrudeGeometry(shell, {
    depth: 0.035,
    curveSegments: 8,
    bevelSegments: 2,
    bevelThickness: 0.019,
    bevelSize: 0.018,
  });
  const depth = (x, y) =>
    1.07 - 0.48 * x * x - 0.35 * y * y - 0.16 * Math.min(y, 0);
  const { position: p, normal: n } = geo.attributes;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setZ(i, p.getZ(i) + depth(x, y));
    const v = new T.Vector3(
      n.getX(i) + 0.96 * x * n.getZ(i),
      n.getY(i) + (0.7 * y + (y < 0 ? 0.16 : 0)) * n.getZ(i),
      n.getZ(i),
    ).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  // The software renderer expects indexed geometry.
  geo.setIndex(Array.from({ length: p.count }, (_, i) => i));
  mesh(face, geo, 0xffedcd, 0, 0, 0, 0.04);
  for (const s of [-1, 1]) {
    ball(
      face,
      0xf58e83,
      s * 0.434,
      -0.185,
      depth(0.434, -0.185) + 0.055,
      0.088,
      0.042,
      0.024,
    ).rotation.y = s * 0.4;
    ball(
      face,
      0x769947,
      s * 0.055,
      0.315,
      1.103,
      0.078,
      0.04,
      0.024,
    ).rotation.z = s * 0.52;
    ball(face, 0xf05952, s * 0.033, 0.243, 1.118, 0.063, 0.072, 0.03);
  }
  for (const [y, count] of [
    [-0.265, 3],
    [-0.395, 2],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * 0.16;
      ball(face, 0x653e38, x, y, depth(x, y) + 0.047, 0.043, 0.043, 0.022);
    }
  }
}
