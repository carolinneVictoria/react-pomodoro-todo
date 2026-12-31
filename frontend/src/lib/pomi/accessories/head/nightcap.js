import { LatheGeometry, Vector2 } from "three";
import { hoop } from "../details.js";
export default function nightcap(parent, { group, ball, mesh, young, star }) {
  const g = group(parent);
  g.position.set(0, young ? 0.014 : -0.075, -0.065);
  g.rotation.set(-0.06, -0.018, -0.061);
  const geo = new LatheGeometry(
    [
      [0.685, 0],
      [0.68, 0.136],
      [0.596, 0.302],
      [0.463, 0.45],
      [0.32, 0.54],
      [0.194, 0.588],
      [0.108, 0.604],
      [0.049, 0.615],
      [0, 0.612],
    ].map((v) => new Vector2(...v)),
    42
  );
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i) / 0.615;
    p.setX(i, p.getX(i) + 0.632 * u ** 4);
    p.setY(i, p.getY(i) - 0.143 * u ** 11);
  }
  geo.computeVertexNormals();
  mesh(g, geo, 0x8974da, 0, 0, 0);
  hoop(g, mesh, 0xffeacb, 0.681, 0.094, 0.07);
  ball(g, 0xfff3db, 0.646, 0.422, 0.008, 0.157, 0.156, 0.156);
  for (const [x, y, z, r] of [
    [-0.24, 0.27, 0.561, 0.08],
    [0.136, 0.356, 0.551, 0.067],
    [0.391, 0.239, 0.532, 0.044],
  ])
    star(g, x, y, z, r, 0xffdf75).rotation.x = -0.56;
}
