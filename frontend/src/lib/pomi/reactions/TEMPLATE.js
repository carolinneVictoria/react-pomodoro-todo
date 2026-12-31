// Copie para <id>.js e registre o módulo em catalog.js. Veja REACTIONS.md.
export function apply(p, { w, clock }) {
  p.roll = w * 0.08 * Math.sin(clock * 3);
  p.eyeY = w * 0.2;
}
