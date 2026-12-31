import { dome, hoop } from "../details.js";
export default function frog(parent, kit) {
  const { ball, mesh, line } = kit;
  const g = dome(parent, kit, 0x71c961);
  hoop(g, mesh, 0x419e64, 0.722, 0.069, 0.047);
  for (const s of [-1, 1]) {
    ball(g, 0x71c961, s * 0.379, 0.44, 0.236, 0.172, 0.181, 0.164);
    ball(g, 0xfff9df, s * 0.379, 0.456, 0.328, 0.127, 0.13, 0.093);
    ball(g, 0x393434, s * 0.36, 0.464, 0.413, 0.059, 0.079, 0.031);
    ball(g, 0xffffff, s * 0.36 - 0.014, 0.493, 0.443, 0.014, 0.017, 0.008);
    ball(g, 0xff9596, s * 0.286, 0.22, 0.623, 0.085, 0.043, 0.028).rotation.y =
      s * 0.38;
  }
  line(
    g,
    0x315543,
    0.019,
    [-0.147, 0.269, 0.639],
    [0, 0.214, 0.686],
    [0.147, 0.269, 0.639]
  );
}
