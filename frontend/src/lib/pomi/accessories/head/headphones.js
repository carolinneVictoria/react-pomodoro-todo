export default function headphones(g, { ball, line, fitted }) {
  line(
    g,
    0x734faa,
    0.064,
    ...Array.from({ length: 15 }, (_, i) => [
      1.17 * Math.cos((i * Math.PI) / 14),
      (fitted ? 1.12 : 1.27) * Math.sin((i * Math.PI) / 14) - 0.795,
      0.02 - 0.21 * Math.sin((i * Math.PI) / 14) ** 2,
    ]),
  );
  for (let s of [-1, 1]) {
    ball(g, 0x6750ac, 1.16 * s, -0.72, 0.08, 0.184, 0.335, 0.32);
    ball(g, 0xb59af5, 1.27 * s, -0.72, 0.099, 0.14, 0.282, 0.26);
  }
}
