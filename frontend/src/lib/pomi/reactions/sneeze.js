export function apply(p, { w, seconds }) {
  const snap = w * Math.exp(-(((seconds - 1.39) / 0.19) ** 2));
  p.pitch = snap * 0.38 - w * 0.107;
  p.height = -snap * 0.078;
  p.roll = p.leaves = snap * 0.09;
  p.bud = -0.2 * snap;
  p.round = snap;
  p.close = w && seconds > 1.18 && seconds < 1.79 ? 1 : snap;
}
