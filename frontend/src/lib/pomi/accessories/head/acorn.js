import { dome, hoop } from "../details.js";
export default function acorn(parent, kit) {
  const { mesh, ball, line } = kit;
  const g = dome(parent, kit, 0xb36334);
  hoop(g, mesh, 0x804124, 0.724, 0.064, 0.026);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 15; i++) {
      const a = (2 * Math.PI * (i + j * 0.5)) / 15,
        r = j ? 0.575 : 0.705;
      const tile = ball(
        g,
        j ? 0xc47b41 : 0xab592c,
        Math.sin(a) * r,
        0.158 + j * 0.141,
        Math.cos(a) * r,
        0.167,
        0.132,
        0.071
      );
      tile.rotation.set(-0.38 - j * 0.29, a, 0, "YXZ");
    }
  line(g, 0x72422a, 0.062, [0, 0.45, 0], [-0.026, 0.578, 0], [0.064, 0.692, 0]);
  ball(g, 0x95ab33, 0.23, 0.559, 0.064, 0.249, 0.082, 0.113).rotation.z = 0.27;
}
