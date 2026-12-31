import { test } from "node:test";
import assert from "node:assert/strict";
import { crossing, stepFeet } from "../src/lib/pomi/stride.js";

test("cada passada mantém uma sola apoiada, sem deslizar", () => {
  const feet = [0, 1].map(() => ({ position: {}, rotation: {}, userData: {} }));
  for (let n = 0; n <= 100; n++) {
    const phase = n / 100;
    stepFeet(feet, phase, 1);
    const planted = feet[phase < 0.5 ? 1 : 0];
    assert.ok(planted.userData.lift < 1e-10);
    const z = planted.position.z + 0.972 * phase;
    assert.ok(Math.abs(z - (0.164 + 0.243 + (phase < 0.5 ? 0 : 0.486))) < 1e-8);
  }
});
test("travessia vira fora da tela e volta para o ponto inicial nos três tamanhos", () => {
  for (const scale of [0.77, 0.888, 1]) {
    let last,
      max = 0;
    for (let i = 0; i < 1500; i++) {
      const frame = crossing(i / 100, scale, 0);
      if (!frame) break;
      max = Math.max(max, frame.travel);
      last = frame;
    }
    assert.ok(max > 3.65);
    assert.ok(last.travel < 0.001 && Math.abs(last.yaw) < 0.1);
  }
});

import { beat, tapFeet } from "../src/lib/pomi/reactions/dance.js";
import { swingAt } from "../src/lib/pomi/reactions/celebrate.js";

test("o passinho alterna o apoio e devolve os pés à posição de repouso", () => {
  const feet = [0, 1].map(() => ({ position: {}, rotation: {}, userData: {} }));
  stepFeet(feet, 0, 0);
  const neutral = structuredClone(feet);
  for (let i = 0; i < 300; i++) {
    const t = i / 100;
    stepFeet(feet, 0, 0);
    tapFeet(feet, beat(t));
    const support = beat(t) > 0 ? 0 : 1;
    assert.deepEqual(feet[support], neutral[support]);
    assert.ok(feet[1 - support].userData.lift <= 0.07);
    assert.equal(swingAt(t, 1, t, true, false).step, 0);
    assert.equal(swingAt(t, 1, t, false, true).step, 0);
    assert.ok(Math.abs(swingAt(t, 1, t, false, false).roll) < 0.08);
  }
  stepFeet(feet, 0, 0);
  assert.deepEqual(feet, neutral);
});
