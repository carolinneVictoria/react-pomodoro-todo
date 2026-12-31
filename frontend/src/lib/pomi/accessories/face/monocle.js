export default function monocle(face, { ball, line }) {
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
