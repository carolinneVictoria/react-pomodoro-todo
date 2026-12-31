import { Shape, ExtrudeGeometry } from "three";
export default function batwings(parent, { mesh, group, ball, line, young }) {
  const ink = 0x412b59;
  for (const s of [-1, 1]) {
    const wing = group(parent);
    wing.position.set(s * 0.508, young ? -0.138 : -0.217, 0.012);
    wing.rotation.set(-0.16, s * -0.13, s * 0.09);
    const path = new Shape();
    path.moveTo(0, 0);
    path.bezierCurveTo(s * 0.07, 0.39, s * 0.308, 0.622, s * 0.72, 0.53);
    path.quadraticCurveTo(s * 0.53, 0.415, s * 0.633, 0.248);
    path.quadraticCurveTo(s * 0.384, 0.336, s * 0.397, 0.098);
    path.quadraticCurveTo(s * 0.198, 0.209, s * 0.173, -0.03);
    path.lineTo(0, 0);
    const geo = new ExtrudeGeometry(path, {
      depth: 0.073,
      bevelSize: 0.025,
      bevelThickness: 0.03,
      bevelSegments: 4,
      curveSegments: 12,
    });
    geo.setIndex(
      Array.from({ length: geo.attributes.position.count }, (_, i) => i)
    );
    mesh(wing, geo, 0x644290, 0, 0, 0);
    line(
      wing,
      ink,
      0.043,
      [0, 0, 0.11],
      [s * 0.142, 0.315, 0.115],
      [s * 0.382, 0.51, 0.115],
      [s * 0.695, 0.537, 0.112]
    );
    ball(wing, ink, s * 0.695, 0.537, 0.112, 0.047, 0.047, 0.046);
    for (const [x, y] of [
      [0.603, 0.285],
      [0.376, 0.142],
    ]) {
      line(
        wing,
        0xab79d7,
        0.015,
        [s * 0.13, 0.29, 0.11],
        [s * x * 0.68, 0.373, 0.11],
        [s * x, y, 0.11]
      );
    }
    ball(wing, ink, s * 0.086, 0.068, 0.047, 0.105, 0.112, 0.103);
  }
}
