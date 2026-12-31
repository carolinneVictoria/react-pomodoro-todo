export function progress(time, length, ease) {
  return ease(time / 1.15) * ease((length - time) / 1.18);
}
export function mouthPose(yawn) {
  return {
    x: 0.05 + 0.073 * yawn,
    y: 0.157 * yawn,
    tongue: yawn > 0.74,
    up: 0.167 * yawn,
    height: 0.022 * yawn,
  };
}
