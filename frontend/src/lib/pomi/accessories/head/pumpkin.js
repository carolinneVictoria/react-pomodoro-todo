import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export default function pumpkin(parent, { ball, group, line, mesh, young }) {
  const cap = group(parent);
  cap.position.set(0, young ? 0.084 : 0.015, -0.047);
  cap.rotation.set(-0.04, -0.07, -0.075);
  const ink = 0x502841;
  ball(cap, 0xec751f, 0, 0.106, 0, 0.806, 0.298, 0.752);
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5;
    const lobe = ball(
      cap,
      i % 2 ? 0xff8721 : 0xff9628,
      0.465 * Math.sin(angle),
      0.103,
      0.445 * Math.cos(angle),
      0.294,
      0.335,
      0.401
    );
    lobe.rotation.y = angle;
  }
  line(
    cap,
    0x588134,
    0.069,
    [0, 0.36, 0],
    [0.015, 0.488, 0],
    [0.105, 0.585, 0]
  );
  ball(cap, 0x85a442, 0.104, 0.581, 0, 0.067, 0.055, 0.068);
  ball(cap, 0x99b742, -0.138, 0.46, 0.016, 0.203, 0.059, 0.112).rotation.z =
    -0.33;
  for (const s of [-1, 1]) {
    const eye = ball(cap, ink, s * 0.244, 0.18, 0.786, 0.057, 0.076, 0.037);
    eye.rotation.y = s * 0.31;
    ball(cap, 0xffdf89, s * 0.245 - 0.012, 0.211, 0.819, 0.013, 0.016, 0.009);
  }
  const smile = ball(cap, ink, 0, 0.094, 0.843, 0.122, 0.079, 0.023);
  const points = smile.geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i);
    points.setY(i, (y > 0 ? y * 0.26 : y) + 0.24 * x * x);
    points.setZ(i, points.getZ(i) - 1.35 * x * x);
  }
  smile.geometry.computeVertexNormals();
  const tooth = new RoundedBoxGeometry(0.058, 0.049, 0.023, 2, 0.011);
  if (!tooth.index)
    tooth.setIndex(
      Array.from({ length: tooth.attributes.position.count }, (_, i) => i)
    );
  mesh(cap, tooth, 0xfff6d8, -0.025, 0.094, 0.864);
}
