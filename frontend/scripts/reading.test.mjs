import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, Mesh, SphereGeometry, Vector3 } from "three";
import { readingArm } from "../src/lib/pomi/reading.js";

test("leitura mantém as duas mãos presas ao corpo e restaura a malha ao soltar", () => {
  for (const [pot, young] of [
    [true, true],
    [true, false],
    [false, false],
  ])
    for (const side of [-1, 1]) {
      const body = new Group(),
        arm = new Group(),
        book = new Group();
      const hand = new Mesh(new SphereGeometry(1, 22, 16));
      arm.add(hand);
      body.rotation.set(0.12, side * 0.035, 0.01);
      body.updateMatrix();
      book.rotation.x = 0.35;
      book.position.set(0, pot ? -0.568 : -0.563, pot ? 1.665 : 1.45);
      arm.position.set(side * 0.68, -0.45, 1.39);
      arm.scale.setScalar(0.79);
      hand.position.y = -0.144;
      hand.scale.set(0.157, 0.302, 0.17);
      const { fit, anchor } = readingArm(arm, side, pot, young);
      const { position, normal } = hand.geometry.attributes;
      const orig = position.array.slice(),
        norm = normal.array.slice();
      for (const weight of [0.001, 0.45, 1, 0.36, 0]) {
        book.scale.setScalar(weight * (pot ? 0.93 : 1));
        fit(body, book, weight);
        assert.ok(position.array.every(Number.isFinite));
        if (weight === 1) {
          let distance = Infinity;
          book.updateMatrix();
          const toBook = book.matrix.clone().invert();
          let front = -Infinity;
          for (let i = 0; i < position.count; i++) {
            const pt = new Vector3()
              .fromBufferAttribute(position, i)
              .applyMatrix4(hand.matrix)
              .applyMatrix4(arm.matrix)
              .applyMatrix4(body.matrix);
            distance = Math.min(distance, pt.distanceTo(anchor));
            front = Math.max(front, pt.applyMatrix4(toBook).z);
          }
          assert.ok(
            front < -0.2 && front > -0.31,
            "apoio na lateral do livro " + front,
          );
          assert.ok(distance < 0.105, "distância ao ombro " + distance);
        }
      }
      assert.deepEqual(position.array, orig);
      assert.deepEqual(normal.array, norm);
    }
});
