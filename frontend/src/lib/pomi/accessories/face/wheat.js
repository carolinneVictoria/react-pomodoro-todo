export default function wheat(parent, { ball, line }) {
  line(
    parent,
    0xa88431,
    0.012,
    [0.073, -0.041, 0.028],
    [0.222, -0.105, 0.074],
    [0.449, -0.135, 0.069],
    [0.581, -0.138, 0.044]
  );
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      ball(
        parent,
        0xffcd50,
        0.451 + 0.072 * i,
        -0.132 + s * (0.039 - 0.007 * i),
        0.073,
        0.069,
        0.029,
        0.029
      ).rotation.z = s * 0.46;
    }
}
