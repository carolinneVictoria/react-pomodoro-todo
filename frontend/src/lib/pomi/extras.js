import { SphereGeometry } from "three";

// Keep new meshes separate from the ordered, baked occlusion buffers.
export function addDetails({
  body,
  face,
  root,
  head,
  access,
  young,
  ball,
  line,
  mesh,
  group,
}) {
  function star(parent, x, y, z, size, color = 0xffc538) {
    const geometry = new SphereGeometry(1, 32, 24);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i),
        b = p.getY(i);
      const radius =
        0.76 + 0.24 * Math.cos(5 * Math.atan2(a, b)) * Math.hypot(a, b);
      p.setXYZ(i, a * radius, b * radius, p.getZ(i) * 0.36);
    }
    geometry.computeVertexNormals();
    const piece = mesh(parent, geometry, color, x, y, z, 0.16);
    piece.scale.setScalar(size);
    return piece;
  }
  const hat = group(body);
  hat.position.y = young ? 0.69 : 0.84;
  if (head === 7) {
    hat.position.set(0, young ? 0.596 : 0.757, -0.025);
    hat.rotation.set(-0.036, 0, -0.047);
    const brim = ball(hat, 0xc5773c, 0, 0, 0, 1.06, 0.091, 0.944);
    const p = brim.geometry.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) + 1.85 * p.getX(i) ** 4);
    brim.geometry.computeVertexNormals();
    ball(hat, 0xb96233, 0, 0.17, 0, 0.64, 0.32, 0.57);
    ball(hat, 0x763736, 0, 0.116, 0, 0.667, 0.112, 0.6);
    star(hat, 0, 0.177, 0.644, 0.139);
  }
  if (head === 8) {
    for (const s of [-1, 1]) {
      const ear = group(hat);
      ear.position.set(s * 0.38, -0.13, -0.13);
      ear.rotation.z = -s * 0.39;
      ball(ear, 0xfff1db, 0, 0.29, 0, 0.18, 0.465, 0.136);
      ball(ear, 0xff99a3, 0, 0.33, 0.094, 0.104, 0.315, 0.052);
    }
  }
  if (head === 9) {
    hat.rotation.z = 0.18;
    ball(hat, 0x8d254f, 0, 0, 0, 0.68, 0.115, 0.66);
    ball(hat, 0xd93d69, -0.064, 0.154, 0, 0.802, 0.254, 0.76);
    ball(hat, 0xb22753, -0.12, 0.41, 0, 0.092, 0.075, 0.078);
    ball(hat, 0xffbf54, 0.47, 0.104, 0.57, 0.078, 0.078, 0.06);
  }
  if (head === 10) {
    star(hat, 0.52, -0.2, 0.817, 0.24).rotation.z = -0.29;
    star(hat, 0.29, -0.1, 0.86, 0.118, 0xffed96);
  }
  if (access === 5) {
    ball(face, 0xff8d96, 0, 0.017, 1.042, 0.078, 0.048, 0.042);
    for (const s of [-1, 1])
      for (const j of [-1, 0, 1])
        line(
          face,
          0x743635,
          0.013,
          [s * 0.5, -0.1 + j * 0.057, 0.933],
          [s * 0.686, -0.108 + j * 0.087, 0.842],
          [s * 0.87, -0.127 + j * 0.126, 0.729],
        );
  }
  if (access === 6) {
    const ring = Array.from({ length: 17 }, (_, i) => [
      0.355 + 0.208 * Math.cos((i * Math.PI) / 8),
      0.054 + 0.208 * Math.sin((i * Math.PI) / 8),
      1.036,
    ]);
    line(face, 0xe09232, 0.029, ...ring);
    line(
      face,
      0xc07b33,
      0.013,
      [0.56, 0.055, 1.03],
      [0.68, -0.22, 0.868],
      [0.76, -0.37, 0.63],
    );
    ball(face, 0xffdf66, 0.76, -0.37, 0.63, 0.044, 0.054, 0.04);
  }
  if (access === 7) {
    const patch = group(face);
    patch.position.set(-0.536, -0.166, 0.899);
    patch.rotation.set(0, -0.47, 0.38);
    ball(patch, 0xffcc96, 0, 0, 0, 0.214, 0.092, 0.032);
    for (const j of [-1, 1]) {
      ball(patch, 0xf05d5a, 0, 0, 0.031, 0.066, 0.019, 0.011).rotation.z =
        (j * Math.PI) / 4;
      for (const i of [-1, 1])
        ball(patch, 0xb96a53, j * 0.129, i * 0.023, 0.028, 0.01, 0.01, 0.01);
    }
  }
  if (access === 8) {
    for (const s of [-1, 1]) {
      const rim = Array.from({ length: 25 }, (_, i) => {
        const square = (v) => Math.sign(v) * Math.sqrt(Math.abs(v));
        return [
          s * 0.355 + 0.236 * square(Math.cos((i * Math.PI) / 12)),
          0.054 + 0.176 * square(Math.sin((i * Math.PI) / 12)),
          1.04,
        ];
      });
      line(face, 0x298c88, 0.036, ...rim);
      line(
        face,
        0x25706f,
        0.027,
        [s * 0.59, 0.066, 1.04],
        [s * 0.687, 0.079, 0.93],
        [s * 0.795, 0.106, 0.687],
      );
    }
    line(
      face,
      0x298c88,
      0.029,
      [-0.12, 0.06, 1.04],
      [0, 0.083, 1.069],
      [0.12, 0.06, 1.04],
    );
  }

  let sparkles, drop, magic;
  return function effects(joyAge, shy, hold, t, calm) {
    if (joyAge >= 0 && joyAge < 3) {
      sparkles ??= Array.from({ length: 7 }, (_, i) =>
        star(root, 0, 0, 0, 1, i % 2 ? 0xffe682 : 0xffb928),
      );
      sparkles.forEach((piece, i) => {
        const u = calm ? (i + 1) / 9 : (joyAge - i * 0.274) / 1.28;
        piece.visible = u > 0 && u < 1;
        if (!piece.visible) return;
        const side = i % 2 ? 1 : -1;
        piece.position.set(
          side * u * (1.06 + 0.19 * (i % 3)),
          0.91 + 0.45 * Math.sin(u * 2.68),
          1.23,
        );
        piece.rotation.set(0.16, 0.48 * Math.sin(6 * u), side * 3 * u);
        piece.scale.setScalar(
          (0.17 + 0.035 * (i % 3)) * Math.sin(Math.PI * u) ** 0.6,
        );
      });
    } else sparkles?.forEach((piece) => (piece.visible = false));
    if (shy && !drop) {
      drop = group(body);
      const bead = ball(drop, 0x63ccfa, 0, 0, 0, 0.124, 0.206, 0.118, 0.19);
      const p = bead.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const r = 0.85 - 0.52 * p.getY(i);
        p.setXYZ(i, p.getX(i) * r, p.getY(i), p.getZ(i) * r);
      }
      bead.geometry.computeVertexNormals();
      ball(drop, 0xfaffff, -0.038, -0.036, 0.104, 0.026, 0.045, 0.016);
    }
    if (drop) {
      drop.visible = !!shy;
      drop.scale.setScalar(shy);
      drop.position.set(0.903, 0.65 - shy * 0.23, 1.131);
      drop.rotation.z = 0.21;
    }
    if (hold) magic ??= star(body, 0, -0.34, 1.39, 1);
    if (magic) {
      magic.visible = !!hold;
      magic.position.y = -0.34 + 0.036 * Math.sin(t * 4);
      magic.rotation.set(0, 0.65 * Math.sin(t * 3), 0.14 * Math.cos(t * 4));
      magic.scale.setScalar(0.257 * hold);
    }
  };
}
