import test from "node:test";
import assert from "node:assert/strict";
import { Group, Object3D, Vector3 } from "three";
import { makeReach } from "../src/lib/pomi/reach.js";

test("both shoulders stay inside the fruit when reaching for a prop", () => {
  for (const [young, pot] of [[true, true], [false, true], [false, false]]) {
    const reach = makeReach(young, pot);
    for (const side of [-1, 1]) {
      for (const target of [
        new Vector3(side * 0.16, pot ? -0.505 : -0.59, 1.246),
        new Vector3(side * 0.246, pot ? -0.47 : -0.568, 1.112),
        new Vector3(side * 0.155, -0.232, 1.292),
      ]) {
        const arm = new Group();
        arm.add(new Object3D());
        arm.children[0].userData.bakedWeight = 1;
        reach(arm, side, target, 1);
        arm.updateMatrix();
        const shoulder = new Vector3(0, 0.158, 0).applyMatrix4(arm.matrix);
        const tip = new Vector3(0, -0.446, 0).applyMatrix4(arm.matrix);
        assert.ok(shoulder.distanceTo(new Vector3(0, -0.166, 0)) < 1);
        assert.ok(tip.distanceTo(target) < 1e-6);
      }
    }
  }
});
