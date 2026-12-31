import { rim } from "./rim.js";
export default function visor(parent, { line, ball, mesh, young }) {
  const arc = (x, y) => [x, y, 0.073 - x * x * (young ? 0.52 : 0.46)];
  const pts = Array.from({ length: 96 }, (_, i) => {
    const a = (i * Math.PI) / 48;
    const rounded = (v) => Math.sign(v) * Math.abs(v) ** 0.7;
    const x = 0.706 * rounded(Math.cos(a));
    const y = 0.038 + 0.207 * rounded(Math.sin(a));
    // Leave the smile visible under the bridge.
    return arc(x, y < 0 ? y + 0.19 * Math.exp(-((x / 0.242) ** 2)) : y);
  });
  rim(parent, mesh, 0x513778, 0.058, pts);
  rim(
    parent,
    mesh,
    0x72f4fa,
    0.032,
    pts.map(([x, y, z]) => [x, y, z + 0.037])
  );
  for (const s of [-1, 1]) {
    ball(parent, 0x7965cc, s * 0.737, 0, -0.197, 0.089, 0.145, 0.092);
    ball(parent, 0xff98bc, s * 0.738, 0, -0.118, 0.046, 0.071, 0.029);
    line(
      parent,
      0x574190,
      0.042,
      [s * 0.718, 0, -0.182],
      [s * 0.818, 0, -0.363],
      [s * 0.92, 0, young ? -0.718 : -0.616]
    );
  }
  line(
    parent,
    0xe2ffff,
    0.015,
    arc(-0.475, 0.138),
    arc(-0.341, 0.166),
    arc(-0.173, 0.167)
  );
}
