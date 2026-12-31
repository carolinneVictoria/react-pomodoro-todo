import { Color, SphereGeometry } from "three";

import { taper } from "../catEar.js";

function tint(part, color, amount) {
  const pos = part.geometry.attributes.position;
  const colors = pos.clone(),
    target = new Color(color);
  for (let i = 0; i < pos.count; i++) {
    const mix = amount(pos.getX(i), pos.getY(i), pos.getZ(i));
    const c = part.material.color
      .clone()
      .lerp(target, Math.max(0, Math.min(1, mix)));
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  part.geometry.setAttribute("color", colors);
}

export default function sleepycat(parent, { ball, group, line }) {
  const g = group(parent);
  const fur = 0xffae59,
    cream = 0xffefd3,
    stripe = 0xd46b30,
    ink = 0x592d2a;
  const body = ball(g, fur, 0.15, 0.118, -0.045, 0.397, 0.29, 0.31);
  body.geometry.dispose();
  body.geometry = new SphereGeometry(1, 32, 72).rotateZ(Math.PI / 2);
  tint(body, stripe, (x, y) =>
    Math.max(
      ...[0.065, 0.33, 0.58].map((u, i) => {
        const width = 0.1 * (1 - 0.1 * i);
        return (1 - ((x - u) / width) ** 2 - ((y - 1) / 0.61) ** 2) * 1.65;
      }),
    ),
  );
  const head = group(g);
  head.position.set(-0.18, 0.156, 0.165);
  head.rotation.z = 0.075;
  head.rotation.x = -0.1;
  for (const s of [-1, 1]) {
    taper(ball(head, fur, s * 0.221, 0.21, -0.008, 0.119, 0.174, 0.084), s);
    taper(
      ball(head, 0xff9387, s * 0.229, 0.226, 0.048, 0.068, 0.103, 0.037),
      s,
    );
  }
  ball(head, fur, 0, 0, 0, 0.331, 0.275, 0.26);
  for (const s of [-1, 1]) {
    line(
      head,
      ink,
      0.016,
      [s * 0.074, 0.019, 0.254],
      [s * 0.126, -0.009, 0.243],
      [s * 0.182, 0.018, 0.218],
    );
    ball(
      head,
      0xff907c,
      s * 0.202,
      -0.047,
      0.2,
      0.051,
      0.027,
      0.018,
    ).rotation.y = s * 0.55;
    ball(head, cream, s * 0.05, -0.068, 0.244, 0.083, 0.069, 0.039);
    ball(g, cream, -0.195 + s * 0.131, -0.098, 0.334, 0.105, 0.076, 0.106);
  }
  ball(head, ink, 0, -0.038, 0.284, 0.035, 0.024, 0.019);
  const tail = line(
    g,
    0xee883d,
    0.086,
    [0.44, 0.132, 0.03],
    [0.471, 0.015, 0.174],
    [0.376, -0.063, 0.277],
    [0.239, -0.051, 0.321],
    [0.204, 0.066, 0.327],
  );
  tint(tail, cream, (x, y, z) => (z > 0.22 ? (0.294 - x + 0.42 * y) * 32 : 0));
  ball(g, cream, 0.204, 0.066, 0.327, 0.086, 0.086, 0.086);
}
