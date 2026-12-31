import * as T from "three";
export default function beanie(g, { ball, mesh }) {
  const knit = mesh(
    g,
    new T.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.515),
    0x759fe6,
    0,
    0.12,
    0,
    0.02,
  );
  knit.scale.set(0.727, 0.45, 0.67);
  mesh(
    g,
    new T.TorusGeometry(0.664, 0.102, 12, 60),
    0xffefd5,
    0,
    0.117,
    0,
  ).rotation.x = 1.57;
  ball(g, 0xffefd5, 0, 0.585, 0, 0.155, 0.155, 0.155);
}
