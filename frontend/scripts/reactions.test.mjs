import { test } from "node:test";
import assert from "node:assert/strict";
import { reactions, duration } from "../src/lib/pomi/reactions/catalog.js";
import { createReactions } from "../src/lib/pomi/reactions/runtime.js";
import { planRoutine } from "../src/lib/pomi/reactions/routine.js";

test("Studio e app usam o módulo e o tempo do mesmo catálogo", async () => {
  for (const [id, entry] of Object.entries(reactions)) {
    assert.equal(
      entry.module,
      await import("../src/lib/pomi/reactions/" + id + ".js")
    );
    assert.ok(entry.label.trim());
    if (["action", "care"].includes(entry.mode))
      assert.ok(duration(id) > 0 && duration(id) === entry.duration);
    else assert.equal(entry.duration, null);
    if (entry.module.apply) {
      for (const pot of [true, false])
        for (const w of [0, 0.5, 1]) {
          const pose = {};
          entry.module.apply(pose, {
            w,
            seconds: 1.39,
            clock: 2,
            pot,
            young: pot,
          });
          assert.ok(Object.values(pose).flat().every(Number.isFinite), id);
          if (pose.grip) assert.equal(pose.target.length, 3);
        }
    }
  }
});
test("uma ação bloqueia toques até o fim da recuperação e a pose não persiste", () => {
  let time = 100000;
  const r = createReactions({
    now: () => time,
    refs: {},
    pet: {},
    opts: { stage: 5 },
    host: {},
    sound: {},
    walking: () => false,
    reduced: () => true,
  });
  try {
    assert.ok(r.api.react("magic"));
    let frame;
    const sample = () => r.paint((p) => (frame = p), { render() {} });
    time += 1000;
    sample();
    assert.equal(frame.motion, "magic");
    assert.equal(frame.weight, 1);
    time += duration("magic") - 1000;
    sample();
    assert.equal(frame.motion, "");
    assert.equal(r.api.react("cold"), false);
    time += 750;
    assert.ok(r.api.react("cold"));
    time += 900;
    sample();
    assert.equal(frame.motion, "cold");
  } finally {
    r.destroy();
  }
});
test("a rotina termina com bocejo e respeita a duração das ações", () => {
  for (let stage = 0; stage < 6; stage++) {
    const slots = planRoutine(
      "idle",
      { stage, environment: "winter" },
      60000,
      8000
    );
    assert.equal(slots[0].kind, "cold");
    assert.equal(slots.at(-1).kind, "yawn");
    assert.equal(slots.at(-1).start + duration("yawn"), 60000);
    for (let i = 1; i < slots.length; i++)
      assert.ok(slots[i - 1].start + slots[i - 1].duration <= slots[i].start);
  }
});
