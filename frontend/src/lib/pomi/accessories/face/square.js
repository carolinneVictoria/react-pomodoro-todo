export default function square(face, { line }) {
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
