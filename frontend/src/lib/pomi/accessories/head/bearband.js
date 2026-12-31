import { band } from "./antenna.js";
export default function bearband(parent, kit) {
  const g = band(parent, kit, 0xc18352, 0.127);
  for (const s of [-1, 1]) {
    kit.ball(g, 0xc18352, s * 0.742, -0.058, 0, 0.278, 0.284, 0.169);
    kit.ball(g, 0xffbda5, s * 0.742, -0.048, 0.116, 0.168, 0.171, 0.082);
  }
}
