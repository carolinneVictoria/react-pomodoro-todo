import { retired } from "../src/lib/pomi/accessories/collections.ts";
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
    const active = ids
      .slice(1)
      .filter((id) => !retired[items[0].category].includes(id));
    assert.ok(Object.keys(models).every((id) => ids.includes(id)));
    for (const id of active) assert.equal(typeof models[id], "function");
  }
});
test("coroa e fone preservam o talo", () => {
  for (const item of headItems.filter((i) =>
    ["headphones", "crown"].includes(i.id)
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

import { Group } from "three";
import {
  placement,
  headClearance,
} from "../src/lib/pomi/accessories/placement.js";
import { legacyMount } from "../src/lib/pomi/accessories/legacy.js";

const head = (id) => headItems.findIndex((item) => item.id === id);
const face = (id) => faceItems.findIndex((item) => item.id === id);

test("encaixes antigos preservam a ordem de iluminação em todos os estágios", () => {
  for (let stage = 0; stage < 6; stage++) {
    for (const [index, item] of headItems.entries()) {
      const body = new Group(),
        top = new Group();
      const fit = legacyMount(item.id, stage, false);
      const { parent, extraBakeGroup } = fit.attach(body, top, (p) => {
        const g = new Group();
        p.add(g);
        return g;
      });
      const fitted = item.id === "headphones" && stage === 5;
      const legacy = index > 0 && index <= 6;
      const separate = legacy && (stage < 2 || fitted);
      assert.equal(parent.parent, legacy && !separate ? top : body);
      assert.equal(extraBakeGroup, separate ? parent : null);
      assert.equal(
        fit.lightIndex,
        fitted ? 28 : (legacy ? index : 0) + (stage < 3 ? 7 * (3 - stage) : 0)
      );
    }
  }
  assert.equal(legacyMount("headphones", 5, true).lightIndex, 6);
  assert.equal(legacyMount("newpiece", 5, false).pivot, undefined);
});

test("talo, carinho e sono respeitam as peças abertas e fechadas", () => {
  const fit = (id) => placement({ head: head(id), face: 0, stage: 1 });
  assert.ok(fit("crown").sproutHeight > fit("none").sproutHeight);
  assert.ok(fit("straw").covered);
  for (const hat of ["straw", "starmage", "rainhat", "bucket"])
    assert.equal(fit(hat).sproutHeight, fit("none").sproutHeight);
  assert.ok(fit("crown").stem.at(-1)[1] > fit("none").stem.at(-1)[1]);
  assert.equal(headClearance(head("crown")).raisedGlove, true);
  assert.ok(headClearance(head("headphones")).sleepX > headClearance(0).sleepX);
});

test("peças que cobrem a boca escondem a curva sem mudar as demais peças", () => {
  for (const item of faceItems) {
    const fit = placement({ head: 0, face: face(item.id), stage: 5 });
    assert.equal(
      fit.showMouth,
      ![
        "mask",
        "mustache",
        "muzzle",
        "blackcat",
        "kitty",
        "pacifier",
        "stitches",
        "fangs",
        "snorkel",
        "fox",
      ].includes(item.id)
    );
    assert.equal(fit.masked, item.id === "mask");
  }
});

test("Bosque encantado permite todos os pares sem alterar a luz dos seis estágios", () => {
  for (const cap of ["mushroom", "cub", "starmage"]) {
    for (const detail of ["heartframes", "muzzle", "stardust", "pacifier"]) {
      const h = head(cap),
        f = face(detail);
      assert.ok(headItems[h]?.centered && faceItems[f]?.centered);
      for (let stage = 0; stage < 6; stage++) {
        const combo = placement({ head: h, face: f, stage });
        assert.equal(combo.covered, cap === "starmage" || cap === "mushroom");
        assert.equal(
          combo.showMouth,
          detail !== "muzzle" && detail !== "pacifier"
        );
        assert.equal(
          combo.lightIndex,
          placement({ head: 0, face: 0, stage }).lightIndex
        );
      }
    }
  }
});

test("Halloween mantém a máscara original e combina os acessórios", () => {
  assert.equal(face("mask"), 4);
  assert.equal(faceItems.filter((it) => it.id === "mask").length, 1);
  for (const cap of ["pumpkin", "batwings"]) {
    for (const detail of ["stitches", "fangs", "blackcat", "mask"]) {
      const h = head(cap),
        f = face(detail);
      assert.ok(h > 0 && f > 0);
      for (let stage = 0; stage < 6; stage++) {
        const item = placement({ head: h, face: f, stage });
        assert.equal(item.covered, cap === "pumpkin");
        assert.equal(item.masked, detail === "mask");
        assert.equal(item.showMouth, false);
        assert.equal(
          item.lightIndex,
          placement({ head: 0, face: 0, stage }).lightIndex
        );
      }
    }
  }
});

test("Pó de estrela e sardinhas substituem o blush só enquanto equipados", () => {
  for (let stage = 0; stage < 6; stage++) {
    for (const [index, item] of faceItems.entries()) {
      const fit = placement({ stage, head: 0, face: index });
      assert.equal(fit.showCheeks, !["stardust", "freckles"].includes(item.id));
    }
  }
});

test("Focinhos ocupam o centro da boca sem sobrepor a boca original", () => {
  assert.equal(face("blackcat"), 15);
  assert.equal(face("lolly"), -1);
  for (const id of ["kitty", "blackcat", "muzzle", "fox"]) {
    const index = face(id);
    assert.equal(faceItems[index].anchor, "mouth");
    assert.ok(faceItems[index].centered);
    for (let stage = 0; stage < 6; stage++)
      assert.equal(placement({ head: 0, face: index, stage }).showMouth, false);
  }
});
