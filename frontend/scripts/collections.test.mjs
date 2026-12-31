import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { headItems, faceItems } from "../src/lib/pomi/accessories/catalog.ts";
import {
  collections,
  retired,
  scenePieces,
  collectionFor,
} from "../src/lib/pomi/accessories/collections.ts";
import { placement } from "../src/lib/pomi/accessories/placement.js";
import { addDetails } from "../src/lib/pomi/extras.js";

const scenes = collections.find((c) => c.id === "scenes");
test("Cada peça ativa tem uma coleção e cada cenário tem uma peça", () => {
  const source = readFileSync(
    new URL("../src/lib/petLook.ts", import.meta.url),
    "utf8"
  );
  const ids = Array.from(
    source.matchAll(/category:\s*["']scene["'],\s*id:\s*["']([^"']+)["']/g),
    (m) => m[1]
  ).filter((id) => id !== "none");
  assert.deepEqual(Object.keys(scenePieces).sort(), ids.sort());
  assert.deepEqual(
    [...scenes.head, ...scenes.face].sort(),
    Object.values(scenePieces).sort()
  );
  assert.equal(new Set(collections.map((c) => c.id)).size, collections.length);
  for (const [slot, catalog] of [
    ["head", headItems],
    ["face", faceItems],
  ]) {
    assert.deepEqual(
      collections
        .flatMap((c) => c[slot])
        .concat(retired[slot])
        .sort(),
      catalog
        .slice(1)
        .map((i) => i.id)
        .sort()
    );
    for (const c of collections) {
      assert.ok(c[slot].length > 0);
      for (const id of c[slot]) assert.equal(collectionFor(slot, id), c);
    }
  }
});

// Build actual accessories in body coordinates without a browser or lighting pass.
function group(parent) {
  let g = new T.Group();
  parent.add(g);
  return g;
}
function mesh(parent, geo, c, x, y, z, shine = 0) {
  let o = new T.Mesh(
    geo,
    new T.MeshPhongMaterial({
      color: c,
      specular: new T.Color(shine, shine * 0.8, shine * 0.6),
      shininess: 26,
    })
  );
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function ball(parent, c, x, y, z, a, b, d, shine = 0.02) {
  let o = mesh(parent, new T.SphereGeometry(1, 22, 16), c, x, y, z, shine);
  o.scale.set(a, b, d);
  return o;
}
function line(parent, c, r, ...pts) {
  return mesh(
    parent,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
      24,
      r,
      12
    ),
    c,
    0,
    0,
    0
  );
}
const { star } = addDetails({ ball, mesh, group });
function checkFit(slot, id, index, stage) {
  const body = new T.Group(),
    top = group(body),
    face = group(body);
  face.position.y = stage < 3 ? 0.009 : 0.031;
  if (stage < 2) face.scale.set(1.025, 1.025, 1);
  placement({ head: 0, face: 0, [slot]: index, stage }).attach(
    body,
    top,
    face,
    { group, mesh, ball, line, star }
  );
  body.updateMatrixWorld(true);
  const point = new T.Vector3();
  let near = Infinity,
    far = -Infinity;
  body.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      point.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      // Signed distance proxy for the fruit ellipsoid, allowing for the leaves.
      const d =
        Math.hypot(
          point.x / (stage < 2 ? 1 : 1.073),
          point.y + 0.166,
          point.z
        ) - 1;
      near = Math.min(near, d);
      far = Math.max(far, d);
    }
  });
  const box = new T.Box3().setFromObject(body);
  const label = id + " @ " + stage + " " + near + " " + far;
  assert.ok(
    near < (slot === "head" ? 0.18 : 0.09) && far > 0.005 && far < 1,
    label
  );
  if (slot === "head") assert.ok(box.max.y > 0.62 && box.min.y > -0.1, label);
  else
    assert.ok(box.min.z > 0.15 && box.max.z > 0.74 && box.min.y > -0.65, label);
}
for (const id of [
  ...Object.values(scenePieces),
  "bucket",
  "oval",
  "freckles",
  "plaster",
  "stardust",
  "blackcat",
  "kitty",
  "muzzle",
  "fox",
  "acorn",
  "donut",
  "frog",
])
  test("Encaixe nos seis estágios · " + id, () => {
    const slot = headItems.some((item) => item.id === id) ? "head" : "face";
    const catalog = slot === "head" ? headItems : faceItems;
    for (let stage = 0; stage < 6; stage++)
      checkFit(
        slot,
        id,
        catalog.findIndex((item) => item.id === id),
        stage
      );
  });
