import { cheeks } from "../details.js";
export default function daisies(parent, kit) {
  const { ball } = kit;
  cheeks(parent, kit, (p, s) => {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ball(
        p,
        0xfff7d7,
        0.077 * Math.cos(a),
        0.077 * Math.sin(a),
        0.018,
        0.051,
        0.05,
        0.032
      );
    }
    ball(p, 0xffb625, 0, 0, 0.048, 0.057, 0.057, 0.035);
    ball(p, 0xffed98, -s * 0.173, -0.028, 0.006, 0.021, 0.021, 0.015);
  });
}
