import * as T from "three";

// Timings in seconds. All positions are local to the stage, including the pot.
const ease = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
};
const pulse = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
const bites = [0.93, 1.45, 1.97];
export function carePose(name, t, plant, calm) {
  const start = ease(t / 0.42),
    end = ease((3.25 - t) / 0.46);
  const energy = calm ? 0 : start * end;
  const happy = energy * ease((t - 2.22) / 0.31);
  if (name === "play") {
    // Shorter flights after each impact, with constant gravity.
    const time = Math.max(0, t - 0.12);
    const landings = [0, 0.9, 1.64, 2.2];
    let height = 0,
      impact = 0;
    for (let i = 1; i < landings.length; i++) {
      const from = landings[i - 1],
        to = landings[i];
      if (time >= from && time < to)
        height = 3.15 * (time - from) * (to - time);
      impact += pulse(time, to, 0.049) * (1.24 - i * 0.24);
    }
    const x = calm ? 0 : (plant ? 1.15 : 1.51) * (2 * ease(t / 2.62) - 1);
    const size = 0.88 * ease(t / 0.22) * ease((2.67 - t) / 0.31);
    const follow = calm ? 0 : start * ease((2.63 - t) / 0.46);
    return {
      ball: { x, size, height: calm ? 0 : height, impact: calm ? 0 : impact },
      happy: ease((t - 2.36) / 0.26) * ease((3.25 - t) / 0.24),
      eyeX: follow * x * 0.37,
      eyeY: follow * (height * 0.55 - 0.54),
      lean: 0,
      squash: 0,
      chew: 0,
    };
  }
  if (plant) {
    const pour = ease((t - 0.32) / 0.38) * ease((2.35 - t) / 0.5);
    return {
      pour,
      energy,
      happy,
      eyeX: -0.46 * energy * pour,
      eyeY: energy * pour * (0.31 - 0.54 * ease((t - 0.66) / 0.94)),
      lean: -0.066 * energy * pour,
      squash: 0,
      chew: 0,
    };
  }
  const nibble = bites.reduce((sum, c) => sum + pulse(t, c, 0.12), 0);
  const left =
    1 - bites.reduce((sum, c) => sum + ease((t - c + 0.08) / 0.23), 0) / 3;
  const approach = ease(t / 0.78);
  return {
    approach,
    left,
    biteLift: 0.078 * nibble * energy,
    grip: energy * approach * ease((2.57 - t) / 0.41),
    energy,
    happy,
    eyeX: energy * 0.41 * (1 - approach),
    eyeY: -0.31 * energy * (1 - happy),
    lean: 0.035 * energy * Math.sin(t * 5),
    squash: 0.036 * nibble * energy,
    chew: calm
      ? 0
      : ease((t - 0.39) / 0.33) *
        ease((2.28 - t) / 0.31) *
        (0.112 - 0.087 * nibble),
  };
}

export function careProps({ root, ball, line, group, mesh, cam }) {
  const cookie = group(root),
    water = group(root),
    toy = group(root.parent),
    can = group(water);
  const crumbs = group(root);
  ball(cookie, 0xc57a38, 0, -0.015, 0, 0.236, 0.235, 0.085);
  ball(cookie, 0xf4b965, 0, 0.01, 0.025, 0.235, 0.232, 0.075);
  for (const [x, y] of [
    [-0.1, 0.08],
    [0.09, 0.11],
    [0.02, -0.04],
    [-0.08, -0.12],
    [0.13, -0.08],
  ])
    ball(cookie, 0x67372a, x, y, 0.088, 0.036, 0.036, 0.024);
  for (let i = 0; i < 4; i++)
    ball(crumbs, i % 2 ? 0xae592d : 0xffca74, 0, 0, 0, 1, 1, 1);
  // A small enamel watering can with a curved handle and brass rose.
  const mint = 0x41b6ad;
  line(
    can,
    0x258983,
    0.046,
    [-0.2, 0.14, 0],
    [-0.44, 0.17, 0],
    [-0.48, -0.05, 0],
    [-0.2, -0.13, 0],
  );
  line(can, mint, 0.056, [0.15, -0.09, 0], [0.34, -0.06, 0], [0.57, 0.22, 0]);
  ball(can, 0xffbf53, 0.57, 0.22, 0, 0.066, 0.112, 0.09).rotation.z = 0.72;
  ball(can, mint, 0, 0, 0, 0.305, 0.266, 0.231);
  ball(can, 0x72dbbe, 0, 0.185, 0, 0.277, 0.055, 0.206);
  for (let i = 0; i < 5; i++)
    ball(
      can,
      0xfff5d9,
      0.084 * Math.cos(i * 1.257),
      0.084 * Math.sin(i * 1.257),
      0.22,
      0.053,
      0.053,
      0.027,
    );
  ball(can, 0xffb536, 0, 0, 0.25, 0.052, 0.052, 0.028);
  const drops = Array.from({ length: 8 }, () => {
    const d = group(water);
    ball(d, 0x50c4ff, 0, 0, 0, 0.066, 0.101, 0.066, 0.28);
    ball(d, 0xe0ffff, -0.018, 0.02, 0.051, 0.014, 0.022, 0.008);
    return d;
  });
  // Coloured panels share one sphere so the seams never flicker.
  const geo = new T.SphereGeometry(0.234, 36, 20);
  const pos = geo.attributes.position,
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getY(i), pos.getX(i)) + Math.PI;
    const col = new T.Color(
      [0xff6f66, 0xffe488, 0x43c8c6, 0xfff3dd, 0xff9253, 0x64aae3][
        Math.floor((a * 3) / Math.PI) % 6
      ],
    );
    colors.push(col.r, col.g, col.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  mesh(toy, geo, 0xffffff, 0, 0, 0, 0.14);
  ball(toy, 0xfffcdf, 0, 0, 0.221, 0.061, 0.061, 0.019);
  return (name, fx, t, calm) => {
    toy.visible = name === "play";
    water.visible = name === "eat" && fx.pour !== undefined;
    cookie.visible = crumbs.visible = name === "eat" && !water.visible;
    if (toy.visible) {
      const { x, size, height, impact } = fx.ball;
      const sy = size * (1 - 0.15 * impact);
      toy.visible = size > 0;
      toy.scale.set(size * (1 + 0.08 * impact), sy, size);
      toy.position
        .set(x, BALL_FLOOR + height + 0.234 * sy, 2.1)
        .applyQuaternion(cam.quaternion);
      toy.rotation.set(0, 0, -x * 3.5);
    }
    if (water.visible) {
      const r = ease(t / 0.39) * ease((2.61 - t) / 0.51);
      can.scale.setScalar(r);
      can.position.set(
        -1.707 - 0.18 * (1 - fx.pour),
        0.73 + 0.21 * (1 - fx.pour),
        1.19,
      );
      can.rotation.z = -0.84 * fx.pour;
      drops.forEach((d, i) => {
        const u = (t - 0.63 - i * 0.166) / 0.55;
        d.visible = u > 0 && u < 1;
        if (!d.visible) return;
        d.position.set(
          -1.155 + 0.194 * u + 0.034 * Math.sin(i * 4) * u,
          0.45 - 1.11 * u * u,
          1.14 - 0.67 * u,
        );
        d.scale.setScalar(Math.sin(Math.PI * u) ** 0.46);
      });
    }
    if (cookie.visible) {
      const r = ease(t / 0.34) * fx.left ** 0.71;
      cookie.scale.setScalar(r);
      cookie.position.set(
        calm ? 0 : 0.81 * (1 - fx.approach),
        -0.117 - 0.19 * r - 0.38 * (1 - fx.approach) + fx.biteLift,
        1.39,
      );
      cookie.rotation.z = calm
        ? 0
        : (1 - fx.approach) * 0.81 + 0.08 * Math.sin(t * 6);
      const u = (t - (bites.findLast((c) => t >= c) ?? -1)) / 0.4;
      crumbs.visible = !calm && u > 0 && u < 1;
      if (crumbs.visible)
        crumbs.children.forEach((c, i) => {
          c.position.set(
            (i % 2 ? 1 : -1) * (0.08 + (0.19 + i * 0.037) * u),
            -0.19 + 0.09 * Math.sin(u * 3.14) - u * u * (0.26 + i * 0.043),
            1.43,
          );
          c.scale.setScalar(
            (0.02 + 0.006 * (i % 2)) * Math.sin(u * Math.PI) ** 0.65,
          );
        });
    }
  };
}

// The toy moves in front of the pot, on the same floor for every stage.
const BALL_FLOOR = -1.34;
export function ballShadow(buf, width, height, ball) {
  if (!ball?.size) return;
  const cx = width * (0.5 + ball.x / 3.9);
  const cy = height * (0.5 - BALL_FLOOR / 3.14);
  const rx = (width / 3.9) * (0.18 + ball.height * 0.15);
  const ry = (height / 3.14) * (0.039 + ball.height * 0.045);
  const alpha = (ball.size * 0.66) / (1 + 5 * ball.height);
  for (
    let y = Math.max(0, Math.floor(cy - 3 * ry));
    y < Math.min(height, cy + 3 * ry);
    y++
  ) {
    const row = alpha * Math.exp(-(((y - cy) / ry) ** 2));
    for (
      let x = Math.max(0, Math.floor(cx - 3 * rx));
      x < Math.min(width, cx + 3 * rx);
      x++
    ) {
      const i = (y * width + x) * 4;
      const opacity = row * Math.exp(-(((x - cx) / rx) ** 2));
      buf[i + 3] += (255 - buf[i + 3]) * opacity;
    }
  }
}
