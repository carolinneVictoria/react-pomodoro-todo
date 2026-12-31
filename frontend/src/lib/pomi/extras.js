import { SphereGeometry } from "three";

// Keep new meshes separate from the ordered, baked occlusion buffers.
export function addDetails({ body, root, ball, mesh, group }) {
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
  let sparkles, drop, magic;
  function effects(joyAge, shy, hold, t, calm) {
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
  }
  return { star, effects };
}
