export function apply(p, { w }) {
  p.pitch = -w * 0.11;
  p.height = w * 0.049;
  p.raise = 2.29 * w;
  p.release = w;
  p.close = w;
  p.smile = w;
}
