import { pin } from "../details.js";
export default function butterfly(parent, kit) {
  const g = pin(parent, kit),
    { ball, line } = kit;
  for (const s of [-1, 1]) {
    ball(g, 0xe34073, s * 0.157, 0.09, 0.062, 0.128, 0.195, 0.064).rotation.z =
      -s * 0.65;
    ball(g, 0xff92b2, s * 0.16, 0.104, 0.094, 0.103, 0.15, 0.051).rotation.z =
      -s * 0.65;
    ball(g, 0xff8862, s * 0.127, -0.105, 0.059, 0.106, 0.119, 0.06).rotation.z =
      s * 0.36;
    ball(g, 0xffdf8c, s * 0.15, -0.109, 0.114, 0.041, 0.044, 0.019);
    ball(g, 0xfff7cf, s * 0.203, 0.158, 0.139, 0.039, 0.047, 0.016);
    line(
      g,
      0x66314a,
      0.013,
      [0, 0.103, 0.102],
      [s * 0.024, 0.189, 0.095],
      [s * 0.071, 0.245, 0.092]
    );
    ball(g, 0x66314a, s * 0.071, 0.245, 0.092, 0.023, 0.024, 0.024);
  }
  ball(g, 0x763953, 0, 0, 0.097, 0.049, 0.154, 0.049);
}
