import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";

// A single wide mask spans both eyes. Close its curve and match the sampling
// density of two separate rims without increasing the cost of all other lines.
export function rim(parent, mesh, color, radius, points) {
  const loop = new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    true
  );
  return mesh(
    parent,
    new TubeGeometry(loop, Math.max(72, points.length), radius, 12, true),
    color,
    0,
    0,
    0
  );
}
