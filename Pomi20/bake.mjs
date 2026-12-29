// Deterministic multi-view visibility bake. Run once after changing the geometry.
import * as T from "three";
import { writeFileSync } from "node:fs";
globalThis.document = {
  createElement: () => ({
    style: {},
    firstChild: {
      getContext: () => ({ createImageData: () => ({ data: [] }) }),
    },
    setAttribute() {},
  }),
};
const { createPet } = await import("./src/pomi.js");
const count = +process.env.SAMPLES || 384;
function bake(objects) {
  const positions = [],
    normals = [],
    indices = [],
    v = new T.Vector3(),
    m = new T.Matrix3();
  for (let obj of objects) {
    const geo = obj.geometry,
      p = geo.attributes.position,
      n = geo.attributes.normal,
      start = positions.length / 3;
    m.getNormalMatrix(obj.matrixWorld);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
        .applyMatrix4(obj.matrixWorld)
        .toArray(positions, positions.length);
      v.fromBufferAttribute(n, i)
        .applyNormalMatrix(m)
        .toArray(normals, normals.length);
    }
    if (!obj.userData.moving)
      for (let i of geo.index.array) indices.push(i + start);
  }
  const P = new Float32Array(positions),
    N = new Float32Array(normals),
    I = new Uint32Array(indices);
  const dim = 300,
    F = dim / 3.5,
    Z = new Float32Array(dim * dim),
    l = P.length / 3;
  const X = new Float32Array(l),
    Y = new Float32Array(l),
    D = new Float32Array(l),
    lit = new Float32Array(l),
    weight = new Float32Array(l);
  for (let j = 0; j < count; j++) {
    let y = 1 - (2 * (j + 0.5)) / count,
      r = Math.sqrt(1 - y * y),
      u = Math.cos(j * 2.39996323),
      v = Math.sin(j * 2.39996323),
      x = r * u,
      z = r * v;
    const strength =
      0.36 +
      0.47 * (1 + y) +
      2.6 * Math.max(0, -0.43 * x + 0.73 * y + 0.53 * z) ** 4;
    Z.fill(-10);
    for (let i = 0; i < l; i++) {
      let a = P[i * 3],
        b = P[i * 3 + 1],
        c = P[i * 3 + 2],
        w = u * a + v * c;
      X[i] = dim / 2 + F * (v * a - u * c);
      Y[i] = dim / 2 + F * (b * r - w * y);
      D[i] = r * w + y * b;
    }
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i],
        b = I[i + 1],
        c = I[i + 2],
        fx = X[a],
        fy = Y[a],
        dx = X[b] - fx,
        dy = Y[b] - fy,
        ex = X[c] - fx,
        ey = Y[c] - fy,
        det = dx * ey - ex * dy;
      if (det <= 0) continue;
      const minX = Math.ceil(Math.min(fx, X[b], X[c])),
        maxX = Math.max(fx, X[b], X[c]),
        maxY = Math.max(fy, Y[b], Y[c]);
      for (let h = Math.ceil(Math.min(fy, Y[b], Y[c])); h <= maxY; h++)
        for (let g = minX; g <= maxX; g++) {
          const s = (g - fx) * ey - (h - fy) * ex,
            t = (h - fy) * dx - (g - fx) * dy;
          if (s < 0 || t < 0 || s + t > det) continue;
          let q = h * dim + g,
            depth = D[a] + (s * (D[b] - D[a]) + t * (D[c] - D[a])) / det;
          if (depth > Z[q]) Z[q] = depth;
        }
    }
    for (let i = 0; i < l; i++) {
      let k = i * 3,
        w = N[k] * x + N[k + 1] * y + N[k + 2] * z;
      if (w <= 0) continue;
      let du = 0.012 * F * (v * N[k] - u * N[k + 2]),
        dv = 0.012 * F * (r * N[k + 1] - y * (u * N[k] + v * N[k + 2]));
      let diff = Z[Math.round(X[i] + du) + dim * Math.round(Y[i] + dv)] - D[i];
      weight[i] += w * strength;
      if (diff > 0.014) lit[i] += (w * strength) / (1 + diff * 0.58);
    }
  }
  const bytes = Buffer.alloc(l);
  for (let i = 0; i < l; i++)
    bytes[i] = Math.round((255 * lit[i]) / (weight[i] || 1));
  // Smooth the light field across neighboring vertices to suppress shadow aliasing.
  let offset = 0;
  for (const obj of objects) {
    const geo = obj.geometry,
      idx = geo.index.array,
      len = geo.attributes.position.count;
    for (let pass = 0; pass < 2; pass++) {
      const sum = new Float32Array(len),
        weights = new Float32Array(len);
      for (let i = 0; i < idx.length; i += 3)
        for (let j = 0; j < 3; j++) {
          let a = idx[i + j],
            b = idx[i + ((j + 1) % 3)];
          sum[a] += bytes[b + offset];
          weights[a]++;
        }
      for (let i = 0; i < len; i++)
        if (weights[i])
          bytes[i + offset] = Math.round(
            bytes[i + offset] * 0.55 + (0.45 * sum[i]) / weights[i],
          );
    }
    offset += len;
  }
  return bytes.toString("base64");
}
let data = [];
for (const stage of [5, 2, 1, 0, 5])
  for (let head = 0; head <= 6; head++) {
    if (data.length === 28 && head !== 6) continue;
    createPet(
      { append() {} },
      {
        appearance: { head, stage },
        standardFit: data.length < 28,
        still: true,
        size: 4,
        bakeLight: (objects) => data.push(bake(objects)),
      },
    );
  }
writeFileSync("src/light.js", "export default " + JSON.stringify(data) + ";\n");
