import { brim } from "./bucket.js";
export default function rainhat(parent, kit) {
  const g = kit.group(brim(parent, kit, true));
  g.position.set(0.337, 0.31, 0.528);
  g.rotation.set(-0.38, 0.56, 0, "YXZ");
  const { ball } = kit;
  ball(g, 0xfffada, 0, 0, 0, 0.169, 0.169, 0.036);
  ball(g, 0xffb222, 0, -0.038, 0.041, 0.109, 0.073, 0.034);
  ball(g, 0xffb222, -0.042, 0.041, 0.043, 0.068, 0.068, 0.037);
  ball(g, 0xff7826, -0.117, 0.028, 0.051, 0.043, 0.019, 0.026);
  ball(g, 0x632e2b, -0.069, 0.057, 0.078, 0.012, 0.014, 0.01);
  ball(g, 0xffda43, 0.03, -0.032, 0.073, 0.057, 0.038, 0.02);
}
