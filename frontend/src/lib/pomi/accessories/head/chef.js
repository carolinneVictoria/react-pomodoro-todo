import { cloth, cuff } from "../cloth.js";
export default function chef(parent, { mesh, group, ball, young }) {
  const g = group(parent);
  g.position.set(0, young ? -0.042 : -0.117, -0.018);
  g.rotation.set(-0.042, 0, -0.042);
  const r = young ? 0.708 : 0.782;
  const puff = cloth(
    [
      [0, 0.039, r - 0.146],
      [0, 0.118, r - 0.077],
      [0, 0.185, r + 0.019],
      [0, 0.31, r + 0.077],
      [0, 0.456, r + 0.061],
      [0, 0.575, r - 0.042],
      [0, 0.649, r - 0.229],
      [0, 0.67, 0.278],
      [0, 0.69, 0],
    ],
    () => 0,
    0.088
  );
  mesh(g, puff, 0xfff9eb, 0, 0, 0);
  cuff(g, mesh, 0xffebd1, r);
  for (const s of [-1, 1])
    ball(
      g,
      0xe95474,
      s * 0.039,
      0.021,
      r + 0.009,
      0.053,
      0.083,
      0.031
    ).rotation.z = -s * 0.66;
}
