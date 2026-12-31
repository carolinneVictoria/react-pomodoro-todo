import { Matrix4, Vector3 } from "three";

// A short rounded mitten between the shoulder and the outer page edge.
export function readingArm(arm, side, pot, young) {
  const hand = arm.children[0],
    geometry = hand.geometry;
  const p = geometry.attributes.position,
    n = geometry.attributes.normal;
  const rest = p.array.slice(),
    normals = n.array.slice();
  const inverse = new Matrix4(),
    local = new Vector3(),
    tip = new Vector3(),
    anchor = new Vector3();
  let dirty = false;
  function fit(body, volume, weight) {
    if (!weight) {
      if (dirty) {
        p.array.set(rest);
        n.array.set(normals);
        dirty = false;
      }
      return;
    }
    dirty = true;
    arm.updateMatrix();
    hand.updateMatrix();
    inverse
      .multiplyMatrices(body.matrix, arm.matrix)
      .multiply(hand.matrix)
      .invert();
    anchor
      .set(
        side * (young ? 0.575 : 0.665),
        pot ? -0.404 : -0.465,
        young ? 0.62 : 0.53,
      )
      .applyMatrix4(body.matrix);
    // Keep the wrist substantial as the book pops in and out.
    const size = volume.scale.x / weight;
    tip
      .set(side * 0.71, -0.112, -0.241)
      .multiplyScalar(size)
      .applyQuaternion(volume.quaternion)
      .add(volume.position);
    const reach = 1 - (1 - weight) ** 3;
    for (let i = 0; i < p.count; i++) {
      const j = i * 3,
        x = rest[j],
        y = rest[j + 1],
        z = rest[j + 2];
      const along = (1 + z) * 0.5;
      const belly = 1 - z * z;
      local.lerpVectors(anchor, tip, along);
      local.x += 0.161 * x + side * (0.076 * belly + 0.018 * y);
      local.y += (pot ? 0.166 : 0.198) * y - 0.025 * belly;
      local.applyMatrix4(inverse);
      const blend = weight + (reach - weight) * (1 - along);

      p.setXYZ(
        i,
        x + (local.x - x) * blend,
        y + (local.y - y) * blend,
        z + (local.z - z) * blend,
      );
    }
    geometry.computeVertexNormals();
  }
  return { fit, anchor };
}
