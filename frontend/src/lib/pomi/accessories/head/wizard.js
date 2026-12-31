import { crescent } from "./moon.js";
import { LatheGeometry, Vector2 } from "three";
export default function wizard(
  parent,
  { group, mesh, ball, star, young },
  night = false
) {
  const hat = group(parent);
  hat.position.set(0, young ? 0.01 : -0.068, -0.065);
  hat.scale.y = young ? 1 : 0.884;
  hat.rotation.set(-0.077, 0.06, 0.087);
  const brim = ball(
    hat,
    night ? 0x242651 : 0x514497,
    0,
    0,
    0,
    0.983,
    0.084,
    0.935
  );
  const p = brim.geometry.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setY(i, p.getY(i) + 1.14 * p.getX(i) ** 4);
  brim.geometry.computeVertexNormals();
  const profile = [
    [0.62, 0],
    [0.59, 0.094],
    [0.523, 0.215],
    [0.435, 0.369],
    [0.336, 0.513],
    [0.241, 0.638],
    [0.157, 0.716],
    [0.09, 0.75],
    [0.043, 0.756],
    [0, 0.746],
  ];
  const cone = mesh(
    hat,
    new LatheGeometry(
      profile.map((v) => new Vector2(...v)),
      40
    ),
    night ? 0x35427f : 0x6c5abb,
    0,
    0,
    0
  );
  const pos = cone.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getY(i) / 0.756;
    pos.setX(i, pos.getX(i) - 0.325 * u ** 4);
  }
  cone.geometry.computeVertexNormals();
  mesh(
    hat,
    new LatheGeometry(
      [
        [0.606, 0.086],
        [0.61, 0.103],
        [0.555, 0.222],
        [0.535, 0.229],
      ].map((v) => new Vector2(...v)),
      40
    ),
    night ? 0x202042 : 0xed8e62,
    0,
    0,
    0
  );
  if (night) {
    const badge = group(hat);
    badge.position.set(0, 0.214, 0.608);
    badge.scale.setScalar(0.61);
    crescent(badge, { star, mesh });
  } else star(hat, 0, 0.175, 0.603, 0.148, 0xffda57);
  star(hat, -0.371, 0.699, 0.155, 0.152, 0xffda57).rotation.z = 0.16;
  for (const [x, y, z, r] of [
    [0.17, 0.42, 0.363, 0.077],
    [-0.237, 0.361, 0.399, 0.051],
    [-0.105, 0.556, 0.309, 0.045],
  ]) {
    star(hat, x, y, z, r, 0xffefad).rotation.x = -0.53;
  }
}
