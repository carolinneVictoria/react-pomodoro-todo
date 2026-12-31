import { cheeks } from "../details.js";
export default function dreams(parent, kit) {
  const { ball, star } = kit;
  cheeks(parent, kit, (p, s) => {
    ball(p, 0xb7afea, 0, -0.015, 0.008, 0.147, 0.064, 0.038);
    for (const i of [-1, 0, 1])
      ball(
        p,
        0xfff2ec,
        i * 0.079,
        i ? 0 : 0.032,
        0.026,
        0.063,
        i ? 0.057 : 0.078,
        0.04
      );
    star(p, -s * 0.152, 0.082, 0.018, 0.061, 0xffcd4d);
  });
}
