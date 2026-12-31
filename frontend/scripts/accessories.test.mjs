import { test } from "node:test";
import assert from "node:assert/strict";
import { headItems, faceItems } from "../src/lib/pomi/accessories/catalog.ts";
import {
  headBuilders,
  faceBuilders,
} from "../src/lib/pomi/accessories/builders.js";
import { resolveFit } from "../src/lib/pomi/accessories/fit.ts";

test("IDs estáveis, sem duplicação e com geometria registrada", () => {
  for (const [items, models, legacy] of [
    [
      headItems,
      headBuilders,
      "none bow straw flower crown beanie headphones cowboy bunny beret star",
    ],
    [
      faceItems,
      faceBuilders,
      "none glasses mustache sunglasses mask kitty monocle patch square",
    ],
  ]) {
    const ids = items.map((i) => i.id);
    assert.deepEqual(ids.slice(0, legacy.split(" ").length), legacy.split(" "));
    assert.equal(ids.length, new Set(ids).size);
    assert.deepEqual(ids.slice(1).sort(), Object.keys(models).sort());
    for (const id of ids.slice(1)) assert.equal(typeof models[id], "function");
  }
});
test("coroa e fone preservam o talo", () => {
  for (const item of headItems.filter((i) =>
    ["headphones", "crown"].includes(i.id),
  ))
    assert.ok(!item.covered);
});
test("exceções por estágio não alteram outros visuais", () => {
  const fits = {
    "head.crown": { scale: 0.8, y: 0.2 },
    "head.crown.2": { y: 0.1 },
  };
  assert.deepEqual(resolveFit(fits, "head", "crown", 2), {
    scale: 0.8,
    y: 0.1,
  });
  assert.deepEqual(resolveFit(fits, "head", "crown", 1), {
    scale: 0.8,
    y: 0.2,
  });
  assert.deepEqual(resolveFit(fits, "face", "patch", 2), {});
});
