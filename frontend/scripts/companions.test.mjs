import { test } from "node:test";
import assert from "node:assert/strict";
import {
  companions,
  formerPins,
  migrateLook,
} from "../src/lib/pomi/companions/catalog.ts";
import { collections } from "../src/lib/pomi/accessories/collections.ts";
import { headBuilders } from "../src/lib/pomi/accessories/builders.js";
test("Amigos e modelos substituídos não ocupam a aba Cabeça", () => {
  const hats = collections.flatMap((c) => c.head);
  assert.equal(companions.length, 5);
  for (const id of [...formerPins, "wizard", "bearband"]) {
    assert.ok(!hats.includes(id));
    assert.ok(!headBuilders[id]);
  }
  for (const id of ["cub", "starmage"]) assert.ok(hats.includes(id));
});
test("Uma antiga presilha vira companheiro sem apagar o rosto", () => {
  for (const head of formerPins) {
    const look = migrateLook({ head, face: "glasses" });
    assert.deepEqual(look, { head: "none", face: "glasses", companion: head });
    assert.deepEqual(migrateLook(look), look);
  }
  assert.deepEqual(migrateLook({ head: "wizard", companion: "spider" }), {
    head: "starmage",
    companion: "spider",
  });
  assert.equal(migrateLook({ head: "bearband" }).head, "cub");
});
