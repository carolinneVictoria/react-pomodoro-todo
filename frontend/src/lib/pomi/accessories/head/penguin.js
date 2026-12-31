import { dome, hoop } from "../details.js";
export default function penguin(parent, kit) {
  const { ball, mesh } = kit;
  const g = dome(parent, kit, 0x334565);
  hoop(g, mesh, 0x243551, 0.722, 0.069, 0.047);
  for (const s of [-1, 1]) {
    const patch = ball(
      g,
      0xfff6e4,
      s * 0.151,
      0.235,
      0.625,
      0.206,
      0.195,
      0.072
    );
    patch.rotation.set(-0.6, 0.21 * s, 0);
    ball(g, 0x302537, s * 0.17, 0.269, 0.693, 0.048, 0.061, 0.032);
    ball(g, 0xffffff, s * 0.17 - 0.011, 0.29, 0.722, 0.012, 0.014, 0.008);
    ball(g, 0xff9194, s * 0.262, 0.196, 0.693, 0.052, 0.025, 0.018).rotation.y =
      s * 0.35;
  }
  ball(g, 0xf08530, 0, 0.167, 0.756, 0.09, 0.046, 0.068);
  ball(g, 0xffbf42, 0, 0.2, 0.757, 0.109, 0.054, 0.084);
}
