import { LatheGeometry, Vector2 } from "three";
import { hoop } from "../details.js";
export function brim(parent, { mesh, group, young }, rain) {
  const g = group(parent);
  g.position.set(0, young ? 0.04 : 0.006, -0.022);
  g.rotation.set(-0.055, 0, -0.044);
  const profile = rain
    ? [
        [0, 0.59],
        [0.21, 0.57],
        [0.42, 0.496],
        [0.592, 0.354],
        [0.68, 0.153],
        [0.756, 0.033],
        [0.924, -0.082],
        [0.956, -0.139],
        [0.888, -0.158],
        [0.67, -0.04],
        [0, 0],
      ]
    : [
        [0, 0.508],
        [0.49, 0.508],
        [0.573, 0.482],
        [0.598, 0.424],
        [0.667, 0.115],
        [0.955, -0.06],
        [0.959, -0.108],
        [0.905, -0.125],
        [0.625, 0.016],
        [0, 0],
      ];
  mesh(
    g,
    new LatheGeometry(
      profile.reverse().map((p) => new Vector2(...p)),
      52
    ),
    rain ? 0xffba23 : 0x76c4ea,
    0,
    0,
    0,
    rain ? 0.13 : 0.02
  );
  hoop(g, mesh, rain ? 0xf28a22 : 0xfff0d2, 0.66, 0.043, 0.132);
  return g;
}
export default function bucket(parent, kit) {
  const g = brim(parent, kit, false);
  kit.ball(g, 0xffecbc, 0, 0.303, 0.632, 0.104, 0.105, 0.027);
  kit.star(g, 0, 0.305, 0.667, 0.081, 0xfb8257);
}
