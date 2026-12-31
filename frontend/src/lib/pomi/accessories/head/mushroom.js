import { SphereGeometry } from "three";

export default function mushroom(parent, { mesh, group, ball, young }) {
  const cap = group(parent);
  cap.position.set(0, young ? 0.018 : -0.045, -0.043);
  cap.rotation.set(-0.045, 0.08, -0.073);
  // A soft, rolled cream edge under a tangerine dome.
  ball(cap, 0xffe4b4, 0, 0.007, 0, 0.989, 0.148, 0.908);
  const shell = mesh(cap, new SphereGeometry(1, 48, 32), 0xf56135, 0, 0.061, 0);
  const p = shell.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setY(i, y > 0 ? y * 0.574 : y * 0.105);
  }
  shell.geometry.computeVertexNormals();
  shell.scale.set(1.02, 1, 0.938);
  for (const [lat, count, offset, r] of [
    [0.36, 10, 0.04, 0.116],
    [0.89, 7, 0.36, 0.132],
    [1.37, 3, 0.18, 0.092],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = offset + (i * Math.PI * 2) / count;
      const x = Math.sin(a) * Math.cos(lat),
        y = Math.sin(lat),
        z = Math.cos(a) * Math.cos(lat);
      const radius = r * (1 + 0.14 * Math.cos(i * 3));
      const patch = ball(
        cap,
        0xffefcc,
        1.02 * x,
        0.061 + 0.574 * y,
        0.938 * z,
        radius,
        radius,
        0.036
      );
      patch.quaternion.setFromUnitVectors(
        patch.position.clone().set(0, 0, 1),
        patch.position
          .clone()
          .set(x / 1.02, y / 0.574, z / 0.938)
          .normalize()
      );
    }
  }
}
