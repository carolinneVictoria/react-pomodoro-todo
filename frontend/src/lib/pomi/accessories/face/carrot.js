import { LatheGeometry, Vector2 } from "three";
export default function carrot(parent, { mesh, ball, young }) {
  const geo = new LatheGeometry(
    [
      [0, 0],
      [0.076, 0.004],
      [0.09, 0.034],
      [0.077, 0.106],
      [0.022, 0.252],
      [0, 0.266],
    ].map((pt) => new Vector2(...pt)),
    22
  );
  mesh(parent, geo, 0xff872f, 0, 0.087, young ? -0.075 : -0.094).rotation.set(
    1.51,
    0,
    -0.67
  );
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = 0.43 + 0.067 * i;
      ball(
        parent,
        0xfff2dc,
        s * x,
        -0.018 - 0.034 * (i % 2),
        (young ? -0.035 : -0.049) - x * x * 0.446,
        0.024,
        0.024,
        0.021
      );
    }
}
