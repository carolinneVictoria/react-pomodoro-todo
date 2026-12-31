export function gaze(ms) {
  const keys = [
    [0, 0, 0],
    [480, -0.36, 0.02],
    [1110, -0.36, 0.02],
    [1880, 0.38, 0.04],
    [2480, 0.38, 0.04],
    [3240, 0.14, 0.32],
    [3980, -0.09, 0.34],
    [4710, 0, 0],
  ];
  if (ms < 0 || ms >= 4710) return [0, 0];
  const i = keys.findIndex((k) => k[0] > ms),
    a = keys[i - 1],
    b = keys[i];
  let u = (ms - a[0]) / (b[0] - a[0]);
  u = u * u * (3 - 2 * u);
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}
