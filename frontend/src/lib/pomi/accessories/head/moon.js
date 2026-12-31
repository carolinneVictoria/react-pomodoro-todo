import { Shape, ExtrudeGeometry } from "three";
import { pin } from "../details.js";
export default function moon(parent, kit) {
  return crescent(pin(parent, kit), kit);
}
export function crescent(g, { star, mesh }) {
  const path = new Shape();
  path.moveTo(0.068, 0.236);
  path.bezierCurveTo(-0.286, 0.188, -0.226, -0.257, 0.066, -0.226);
  path.quadraticCurveTo(0.163, -0.221, 0.207, -0.13);
  path.bezierCurveTo(-0.015, -0.185, -0.115, 0.06, 0.068, 0.236);
  const geo = new ExtrudeGeometry(path, {
    depth: 0.052,
    bevelSegments: 4,
    bevelSize: 0.022,
    bevelThickness: 0.025,
  });
  geo.setIndex(
    Array.from({ length: geo.attributes.position.count }, (_, i) => i)
  );
  mesh(g, geo, 0xffbe36, 0, 0, 0.033, 0.13);
  star(g, 0.123, 0.069, 0.098, 0.107, 0xffef9a).rotation.z = -0.19;
}
