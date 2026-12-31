export function apply(p, { w, clock }) {
  p.height = w * 0.021 * Math.sin(clock * 1.9);
  p.close = w;
}
