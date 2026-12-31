import { dome, hoop } from "../details.js";
export default function earflaps(parent, kit) {
  const { mesh, ball, young, line } = kit;
  const g = dome(parent, kit, 0x3e8cb2);
  hoop(g, mesh, 0xffedd6, 0.724, 0.105, 0.07);
  ball(g, 0xffedd6, 0, 0.527, 0, 0.154, 0.151, 0.152);
  for (const s of [-1, 1]) {
    const x = s * (young ? 0.845 : 0.905);
    line(
      g,
      0x3579a1,
      0.087,
      [s * 0.653, 0.064, 0],
      [s * 0.786, -0.052, 0.016],
      [x, -0.298, 0.046]
    );
    ball(g, 0x3579a1, x, -0.353, 0.046, 0.157, 0.33, 0.217).rotation.z =
      s * 0.244;
    ball(g, 0xffe8d1, x, -0.378, 0.134, 0.141, 0.279, 0.177).rotation.z =
      s * 0.244;
    ball(g, 0xf89c72, x, -0.452, 0.298, 0.055, 0.055, 0.027);
  }
}
