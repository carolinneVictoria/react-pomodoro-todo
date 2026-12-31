export default function fox(parent, { ball, line, young }) {
  const z = young ? -0.054 : -0.075;
  for (const s of [-1, 1]) {
    ball(
      parent,
      0xffefd3,
      s * 0.109,
      -0.024,
      z,
      0.157,
      0.093,
      0.075
    ).rotation.z = s * 0.357;
    for (let i = 0; i < 2; i++) {
      const x = s * (0.145 + 0.055 * i);
      ball(
        parent,
        0xaf603d,
        x,
        -0.014 + 0.016 * i,
        z + 0.075,
        0.014,
        0.014,
        0.009
      );
    }
    line(
      parent,
      0x522d30,
      0.011,
      [0, 0.026, z + 0.078],
      [s * 0.053, -0.039, z + 0.081],
      [s * 0.101, -0.019, z + 0.077]
    );
  }
  ball(parent, 0x4b2b31, 0, 0.043, z + 0.085, 0.084, 0.054, 0.045, 0.14);
  ball(parent, 0xffe8cb, -0.022, 0.062, z + 0.125, 0.016, 0.01, 0.008);
}
