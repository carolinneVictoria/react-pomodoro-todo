import { rim } from "./rim.js";
export default function ski(parent, { line, ball, young, mesh }) {
  const pts = Array.from({ length: 48 }, (_, i) => {
    const a = (i * Math.PI) / 24;
    const x = 0.729 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.65;
    return [
      x,
      0.033 +
        0.234 * Math.sin(a) +
        (Math.sin(a) < 0 ? 0.154 * Math.exp(-((x / 0.209) ** 2)) : 0),
      0.071 - x * x * (young ? 0.518 : 0.446),
    ];
  });
  rim(parent, mesh, 0xfff2de, 0.077, pts);
  rim(
    parent,
    mesh,
    0x52b6ed,
    0.043,
    pts.map(([x, y, z]) => [x * 0.966, y * 0.93, z + 0.057])
  );
  for (const s of [-1, 1]) {
    line(
      parent,
      0x4b76c6,
      0.085,
      [s * 0.69, 0.046, -0.206],
      [s * 0.821, 0.058, -0.401],
      [s * 0.923, 0.069, young ? -0.79 : -0.667]
    );
    ball(parent, 0xff9463, s * 0.725, 0.041, -0.1, 0.049, 0.093, 0.04);
    for (const x of [0.465, 0.528])
      line(
        parent,
        0xa7edff,
        0.014,
        [s * x, 0.077, -0.008],
        [s * (x - 0.058), 0.159, 0.046]
      );
  }
}
