import { headClearance } from "../accessories/placement.js";
import * as T from "three";
import { vertices, indices } from "../glove.js";
import { bodyDrop } from "../stride.js";
export function stroke(t, patting, look) {
  const wave = Math.sin(t * 7);
  return {
    roll: patting * (look * -0.36 + 0.09 * wave),
    leaves: -0.075 * patting * wave,
    lift: 0.017 * patting,
    arm: -patting * 0.16,
  };
}
export function createAffection({ scene, group, mesh, ball, opts, reduced }) {
  let affection;
  function makeAffection() {
    const cloud = group(scene),
      glove = group(cloud);
    const geometry = new T.BufferGeometry();
    const xyz = new Float32Array(vertices.length);
    for (let i = 0; i < xyz.length; i += 3) {
      const x = vertices[i] / 10000,
        y = vertices[i + 1] / 10000,
        z = vertices[i + 2] / 10000;
      xyz[i] = -y * 0.385;
      xyz[i + 1] = -x * 0.34 - 0.15 * Math.max(y, 0) ** 2;
      xyz[i + 2] = -z * 0.38;
    }
    geometry.setAttribute("position", new T.BufferAttribute(xyz, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    mesh(glove, geometry, 0xfffcf7, 0, 0, 0, 0.05);
    const hearts = Array.from({ length: 5 }, (_, j) => {
      const h = ball(
        cloud,
        [0xff436b, 0xff798b, 0xf82b56][j % 3],
        0,
        0,
        0,
        1,
        1,
        1,
        0.21
      );
      const pos = h.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i);
        pos.setXYZ(
          i,
          x * (0.91 + 0.22 * y),
          0.75 * y + 0.56 * Math.sqrt(Math.abs(x)) - 0.29,
          pos.getZ(i) * 0.55
        );
      }
      h.geometry.computeVertexNormals();
      return h;
    });
    return { cloud, glove, hearts };
  }
  function showPat(on, age, remaining, hand, look) {
    const ease = (x) => {
      x = Math.max(0, Math.min(1, x));
      return x * x * (3 - 2 * x);
    };
    if (!on) {
      if (affection) affection.cloud.visible = false;
      return;
    }
    affection ??= makeAffection();
    const { cloud, glove, hearts } = affection;
    cloud.visible = true;
    glove.visible = hand;
    const k = opts.stage,
      s = [0.555, 0.605, 0.65, 0.77, 0.888, 1][k],
      base = -1.19 * (1 - s) + (k < 3 ? 0.678 : -bodyDrop) * s;
    const calm = reduced(),
      phase = calm ? 0 : age * 7;
    const fade = calm ? 1 : ease(age / 0.19) * ease(remaining / 0.24);
    glove.scale.setScalar((0.48 + 0.52 * s) * fade);
    const hat = headClearance(opts.head).raisedGlove;
    glove.position.set(
      (0.28 + look * 0.36 + 0.19 * Math.sin(phase)) * s,
      base +
        s * (0.995 + (hat ? 0.122 : 0) + 0.046 * Math.cos(phase * 2)) +
        0.22 +
        0.055 * (1 - fade),
      1.52
    );
    glove.rotation.set(
      -0.65 + 0.12 * Math.sin(phase),
      -0.16,
      0.22 + 0.11 * Math.sin(phase)
    );
    hearts.forEach((h, j) => {
      const side = j % 2 ? 1 : -1,
        u = calm ? (j + 1) / 6 : ((age - j * 0.3) % 1.5) / 1.05;
      h.visible = u > 0 && u < 1;
      if (!h.visible) return;
      const r =
        (0.166 + (j % 3) * 0.019) *
        (0.66 + 0.34 * s) *
        Math.sin(Math.PI * u) ** 0.65 *
        fade;
      h.scale.setScalar(r);
      const origin = base + s * (hat ? 1.02 : 0.92);
      h.position.set(
        side * (0.57 + 0.09 * (j % 3)) * u,
        origin + (1.425 - origin) * (1 - (1 - u) ** 1.25) + 0.16,
        1.16
      );
      h.rotation.set(
        0.12,
        0.55 * Math.sin(6 * u + j),
        side * (-0.26 + 0.23 * Math.cos(5 * u))
      );
    });
  }
  return {
    showPat,
    reset() {
      affection = undefined;
    },
  };
}
