import { cheeks } from "../details.js";
export default function freckles(parent, kit) {
  cheeks(parent, kit, (g, s) => {
    for (const [x, y] of [
      [-0.102, 0.026],
      [0.012, 0.076],
      [0.122, 0.012],
      [0.022, -0.038],
    ])
      kit.ball(g, 0x9a4524, x * s, y, 0.027, 0.026, 0.026, 0.018);
  });
}
