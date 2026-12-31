// Inherit the eye's blink and gaze, or the closed lid's smile and tilt.
export function addLashes({ eyes, closed, line, dark }) {
  for (const [i, eye] of eyes.entries()) {
    const s = i ? 1 : -1;
    for (const [x, y, dx, dy] of [
      [0.066, 0.045, 0.064, 0.059],
      [0.082, 0.016, 0.072, 0.024],
    ]) {
      line(
        eye,
        dark,
        0.015,
        [s * x, y, 0.027],
        [s * (x + dx * 0.6), y + dy * 0.36, 0.029],
        [s * (x + dx), y + dy, 0.022]
      );
    }
    for (const [x, y, z] of [
      [0.427, 0.066, 0.951],
      [0.448, 0.047, 0.942],
    ]) {
      line(
        closed[i],
        dark,
        0.013,
        [s * x, y, z],
        [s * (x + 0.04), y - 0.004, z - 0.017],
        [s * (x + 0.068), y + 0.017, z - 0.032]
      );
    }
  }
}
