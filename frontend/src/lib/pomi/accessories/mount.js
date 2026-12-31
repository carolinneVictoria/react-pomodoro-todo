import * as T from "three";
import { defaults, resolveFit } from "./fit.ts";

// Attachment points in body or face coordinates. +Z faces the viewer.
export function anchorPoint(anchor, young) {
  const y = young ? 0.69 : 0.84;
  return {
    top: [0, y, 0],
    front: [0, y - 0.16, 0.78],
    back: [0, y, -0.14],
    side: [0.52, y - 0.2, 0.817],
    eyes: [0, 0.054, 1.04],
    cheek: [-0.536, -0.166, 0.899],
    mouth: [0, -0.086, 1.05],
  }[anchor];
}

export function mount(
  parent,
  item,
  builder,
  tools,
  slot,
  stage,
  fits,
  localPivot,
) {
  if (!builder) return;
  const pivot = new T.Vector3(
    ...(localPivot ?? anchorPoint(item.anchor, tools.young)),
  );
  const handle = tools.group(parent);
  // Existing models were authored in parent space. New, centered models use the anchor as origin.
  const model = tools.group(handle);
  if (item.centered) model.position.copy(pivot);
  builder(model, tools);
  const meshes = [];
  handle.traverse((o) => {
    if (o.isMesh)
      meshes.push({
        o,
        color: o.material.color.clone(),
        spec: o.material.specular.clone(),
        vertices: o.geometry.attributes.color?.array.slice(),
      });
  });
  function adjust(next) {
    const {
      x = 0,
      y = 0,
      z = 0,
      rx = 0,
      ry = 0,
      rz = 0,
      scale = 1,
      color,
      shine,
    } = resolveFit(next, slot, item.id, stage);
    const rad = Math.PI / 180;
    handle.rotation.set(rx * rad, ry * rad, rz * rad);
    handle.scale.setScalar(scale);
    handle.position
      .copy(pivot)
      .applyQuaternion(handle.quaternion)
      .multiplyScalar(-scale)
      .add(pivot);
    handle.position.x += x;
    handle.position.y += y;
    handle.position.z += z;
    const tint = new T.Color(color ?? "#ffffff");
    for (const m of meshes) {
      const mat = m.o.material;
      mat.color.copy(m.color);
      mat.specular.copy(m.spec);
      if (shine !== undefined)
        mat.specular.setRGB(shine, shine * 0.8, shine * 0.6);
      mat.color.multiply(tint);
      if (m.vertices) {
        const colors = m.o.geometry.attributes.color.array;
        for (let i = 0; i < colors.length; i += 3) {
          colors[i] = m.vertices[i] * tint.r;
          colors[i + 1] = m.vertices[i + 1] * tint.g;
          colors[i + 2] = m.vertices[i + 2] * tint.b;
        }
      }
    }
  }
  if (fits || Object.keys(defaults).length) adjust(fits ?? defaults);
  return adjust;
}
