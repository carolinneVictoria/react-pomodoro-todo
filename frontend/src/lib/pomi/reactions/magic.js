export function apply(p, { w, pot }) {
  p.eyeY = -w * 0.41;
  p.star = w;
  p.grip = w;
  p.target = [0.16, pot ? -0.505 : -0.59, 1.246];
}
