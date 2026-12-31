import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export function makeBook({ group, root, mesh, ball }) {
  const volume = group(root);
  const box = (parent, c, x, y, z, w, h, d, r = 0.02) => {
    const shape = new RoundedBoxGeometry(w, h, d, 2, r);
    if (!shape.index)
      shape.setIndex(
        Array.from({ length: shape.attributes.position.count }, (_, i) => i)
      );
    return mesh(parent, shape, c, x, y, z);
  };
  for (const side of [-1, 1]) {
    const half = group(volume);
    half.rotation.y = side * 0.42;
    half.rotation.z = side * 0.105;
    box(half, 0x246967, side * 0.36, 0, 0, 0.72, 0.59, 0.066, 0.03);
    for (let i = 0; i < 4; i++) {
      box(
        half,
        i % 2 ? 0xfff2d1 : 0xffdfac,
        side * 0.36,
        0.026 - i * 0.002,
        -0.056 - i * 0.037,
        0.664,
        0.565,
        0.036,
        0.007
      );
    }
    box(half, 0xfffbdf, side * 0.36, 0.019, -0.202, 0.657, 0.552, 0.02);
    for (const y of [-0.237, 0.237])
      box(half, 0xffca74, side * 0.36, y, 0.036, 0.57, 0.012, 0.01);
    if (side === 1) {
      ball(half, 0xffcb68, 0.36, 0, 0.04, 0.124, 0.119, 0.018);
      for (const s of [-1, 1])
        ball(
          half,
          0x98d590,
          0.36 + 0.04 * s,
          0.115,
          0.049,
          0.064,
          0.03,
          0.016
        ).rotation.z = s * 0.5;
    } else {
      for (const y of [-0.066, 0, 0.066])
        box(
          half,
          0x8bc2a0,
          -0.35,
          y,
          0.036,
          y === -0.066 ? 0.17 : 0.27,
          0.019,
          0.009
        );
    }
  }
  box(volume, 0x174f54, 0, 0, 0.012, 0.072, 0.596, 0.078, 0.032);
  for (const y of [-0.209, 0.209])
    box(volume, 0xffbe62, 0, y, 0.054, 0.067, 0.026, 0.01);
  box(volume, 0xe55150, -0.455, -0.29, -0.224, 0.073, 0.168, 0.024);
  return volume;
}
export function scanPage(read, bookTime) {
  const scan = (bookTime % 4.6) / 4.6;
  const phase = Math.min(1, scan < 0.82 ? scan / 0.78 : (1 - scan) / 0.18);
  const sweep = phase * phase * (3 - 2 * phase);
  const eyeX = read * (sweep - 0.5) * 0.52;
  return [
    eyeX,
    -read * (0.26 + 0.032 * Math.sin(bookTime * 0.54)),
    eyeX * 0.085,
    -0.118 * read,
  ];
}
export function moveBook(volume, read, bookTime, t, pot, reduced) {
  // Lock the book to the pot, independently of the fruit's breathing and gaze.
  const pop = reduced()
    ? 0
    : 0.045 * Math.exp(-(((bookTime - 0.245) / 0.083) ** 2));
  volume.position.set(
    0,
    (pot ? -0.568 : -0.563) + 0.004 * Math.sin(t * 1.4),
    pot ? 1.665 : 1.45
  );
  volume.rotation.x = 0.35;
  volume.rotation.z = 0.006 * Math.sin(t * 1.2);
  volume.scale.setScalar(read * (1 + pop) * (pot ? 0.93 : 1));
}
export function progress(time, length, ease) {
  return ease(time / 0.205) * ease((length - time) / 0.28);
}
