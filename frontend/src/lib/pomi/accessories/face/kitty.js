export default function kitty(face, { ball, line }) {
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
