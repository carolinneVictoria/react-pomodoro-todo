// Rounded triangular ears, tapered towards the tips.
export function taper(ear, side) {
  const { position, normal } = ear.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const k = 1 - 0.61 * y;
    position.setXYZ(i, x * k, y, z * k);
    normal.setXYZ(i, x, y * k + 0.61 * (x * x + z * z), z);
  }
  ear.rotation.z = -side * 0.32;
}
