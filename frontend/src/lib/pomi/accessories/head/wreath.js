import { hoop } from "../details.js";
export default function wreath(parent, { mesh, group, ball, young }) {
  const g = group(parent);
  g.position.y = young ? 0.018 : -0.009;
  g.rotation.x = 0.094;
  hoop(g, mesh, 0x719443, 0.736, 0.053, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      f = group(g);
    f.position.set(0.754 * Math.sin(a), 0, 0.754 * Math.cos(a));
    f.rotation.set(-0.41, a, 0.1 * i, "YXZ");
    for (let j = 0; j < 7; j++) {
      const b = (2 * Math.PI * j) / 7;
      ball(
        f,
        0xfff6da,
        0.117 * Math.sin(b),
        0.117 * Math.cos(b),
        0,
        0.065,
        0.102,
        0.059
      ).rotation.z = -b;
    }
    ball(f, 0xffb72b, 0, 0, 0.069, 0.089, 0.089, 0.066);
  }
}
