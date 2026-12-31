export function apply(p, { w }) {
  p.eyeX = w * 0.26;
  p.droop = p.rest = w;
  p.roll = -w * 0.136;
}
