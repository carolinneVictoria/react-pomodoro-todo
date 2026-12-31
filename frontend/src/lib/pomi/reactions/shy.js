export function apply(p, { w }) {
  p.eyeX = -w * 0.39;
  p.eyeY = -w * 0.25;
  p.pitch = w * 0.085;
  p.yaw = -w * 0.205;
  p.roll = w * 0.088;
  p.blush = w;
  p.lids = -0.28 * w;
}
