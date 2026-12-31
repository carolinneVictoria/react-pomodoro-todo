import { pin } from "../details.js";
import { TorusGeometry } from "three";
export default function saturn(parent, kit) {
  const g = pin(parent, kit),
    { mesh, star, ball } = kit;
  ball(g, 0x8763dd, 0, 0, 0.112, 0.227, 0.228, 0.226, 0.12);
  for (const [r, c, w] of [
    [0.312, 0xffba4e, 0.039],
    [0.389, 0xffeaa7, 0.017],
  ]) {
    mesh(g, new TorusGeometry(r, w, 10, 46), c, 0, 0, 0.112).rotation.set(
      1.19,
      0,
      0.54,
      "ZXY"
    );
  }
  star(g, 0.239, 0.201, 0.142, 0.084, 0xffea8a);
  star(g, -0.22, -0.21, 0.123, 0.049, 0xffdc58);
}
