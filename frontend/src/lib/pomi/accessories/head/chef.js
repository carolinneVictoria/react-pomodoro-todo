import { hoop } from "../details.js";
export default function chef(parent, { mesh, group, ball, young }) {
  const g = group(parent);
  g.position.set(0, young ? 0.018 : -0.056, -0.073);
  g.rotation.z = -0.068;
  const white = 0xfff6df;
  ball(g, white, 0, 0.178, 0, 0.684, 0.312, 0.682);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    ball(
      g,
      i % 2 ? white : 0xfffbea,
      0.49 * Math.sin(a),
      0.42 + 0.041 * Math.cos(3 * a),
      0.49 * Math.cos(a),
      0.304,
      0.283,
      0.299
    );
  }
  ball(g, white, 0, 0.472, 0, 0.564, 0.323, 0.558);
  hoop(g, mesh, white, 0.596, 0.119, 0.098);
  for (const s of [-1, 1])
    ball(g, 0xef5577, s * 0.044, 0.11, 0.719, 0.059, 0.099, 0.035).rotation.z =
      -s * 0.66;
}
