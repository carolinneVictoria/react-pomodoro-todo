export function apply(p, { w, clock }) {
  const lift = w * Math.sin(clock * 2);
  p.eyeX = lift * 0.36;
  p.eyeY = w * 0.47;
  p.pitch = -w * 0.24;
  p.yaw = lift * 0.18;
}
