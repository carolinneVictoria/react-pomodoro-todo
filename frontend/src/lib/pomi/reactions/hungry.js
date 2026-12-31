export function apply(p, { w, pot }) {
  p.eyeY = -w * 0.2;
  p.droop = w;
  p.rest = pot ? w : 0;
}
