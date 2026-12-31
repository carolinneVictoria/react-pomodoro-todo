export default function heartframes(parent, { line, group, ball, young }) {
  const raspberry = 0xc32657;
  for (const s of [-1, 1]) {
    const rim = group(parent);
    rim.position.set(s * 0.358, 0.029, -0.027);
    rim.rotation.y = s * (young ? 0.31 : 0.264);
    // Rounded lobes with a small notch and a softened lower point.
    const profile = [
      [0, 0.112],
      [0.105, 0.17],
      [0.204, 0.144],
      [0.247, 0.053],
      [0.209, -0.05],
      [0.074, -0.177],
      [0, -0.222],
      [-0.074, -0.177],
      [-0.209, -0.05],
      [-0.247, 0.053],
      [-0.204, 0.144],
      [-0.105, 0.17],
      [0, 0.112],
    ];
    line(rim, raspberry, 0.036, ...profile.map(([x, y]) => [x, y, 0]));
    line(
      rim,
      0xff7698,
      0.015,
      ...profile.map(([x, y]) => [x, y + 0.008, 0.027])
    );
    line(
      parent,
      raspberry,
      0.024,
      [s * 0.59, 0.061, -0.089],
      [s * 0.673, 0.061, -0.175],
      [s * 0.737, 0.064, young ? -0.421 : -0.351]
    );
    ball(rim, 0xffdd95, s * 0.24, 0.044, 0.016, 0.038, 0.038, 0.03);
  }
  line(
    parent,
    raspberry,
    0.026,
    [-0.127, 0.025, 0.036],
    [0, 0.065, 0.051],
    [0.127, 0.025, 0.036]
  );
}
