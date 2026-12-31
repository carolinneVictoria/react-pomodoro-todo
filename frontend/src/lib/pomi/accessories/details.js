import { TorusGeometry, SphereGeometry } from "three";
// Pins sit between the two front leaves or tangent to the small round head.
export function pin(parent, { group, young }) {
  const g = group(parent);
  g.position.set(
    young ? -0.093 : -0.16,
    young ? -0.028 : -0.01,
    young ? -0.115 : -0.137
  );
  g.rotation.set(-0.61, 0.47, -0.16, "YXZ");
  return g;
}
export function dome(parent, { group, young, mesh }, color) {
  const g = group(parent);
  g.position.set(0, young ? 0.006 : -0.064, -0.053);
  g.rotation.x = -0.072;
  const cap = mesh(
    g,
    new SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 1.72),
    color,
    0,
    0.03,
    0
  );
  cap.scale.set(0.765, 0.473, 0.74);
  return g;
}
export function hoop(parent, mesh, color, r, width, y) {
  const ring = mesh(
    parent,
    new TorusGeometry(r, width, 14, 48),
    color,
    0,
    y,
    0
  );
  ring.rotation.x = Math.PI / 2;
  return ring;
}
export function tinyFace(g, { ball, line }, z, ink = 0x542837) {
  for (const s of [-1, 1]) {
    ball(g, ink, s * 0.087, 0.02, z, 0.021, 0.03, 0.017);
    ball(g, 0xff8b98, s * 0.126, -0.022, z - 0.018, 0.032, 0.017, 0.014);
  }
  line(
    g,
    ink,
    0.009,
    [-0.035, -0.008, z + 0.012],
    [0, -0.033, z + 0.013],
    [0.035, -0.008, z + 0.012]
  );
}
export function cheeks(parent, { group, young }, decorate) {
  for (const side of [-1, 1]) {
    const patch = group(parent);
    patch.position.set(side * 0.568, -0.181, young ? -0.191 : -0.145);
    patch.rotation.set(0.044, side * 0.58, side * 0.12);
    decorate(patch, side);
  }
}
