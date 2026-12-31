export function apply(p, { w, clock, pot }) {
  const tremble = w * Math.sin(clock * 32);
  p.roll = tremble * 0.028;
  p.bud = 0.055 * tremble;
  p.grip = w;
  p.target = [0.246, pot ? -0.47 : -0.568, 1.112];
}
