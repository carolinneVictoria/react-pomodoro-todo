import ghost from "./ghost.js";
import honeybee from "./honeybee.js";
import spider from "./spider.js";
import sleepycat from "./sleepycat.js";

const pets = { ghost, honeybee, spider, sleepycat };

export function companionPortrait(scene, id, tools) {
  if (!Object.hasOwn(pets, id)) return;
  const actor = tools.group(scene);
  actor.scale.setScalar(
    { ghost: 3.7, honeybee: 4.1, spider: 3.6, sleepycat: 2.7 }[id]
  );
  actor.position.y = id === "spider" ? -0.22 : -0.12;
  actor.rotation.y = -0.13;
  pets[id](actor, { ...tools, animate: () => {} });
}

export function createCompanion(scene, id, scale, tools) {
  if (!Object.hasOwn(pets, id)) return null;
  const { group, animate } = tools;
  // Keep the friend in the scene, outside the tomato's skeleton and baked lighting.
  const orbit = group(scene),
    actor = group(orbit);
  const small = 0.68 + 0.32 * scale;
  const flying = id === "honeybee" || id === "ghost";
  const radius =
    small * { sleepycat: 0.68, spider: 1.02, honeybee: 1.05, ghost: 0.96 }[id];
  const x = 1.5 * scale + 0.89 * (1 - scale);
  const floor = -1.218;
  const y = flying
    ? (id === "ghost" ? 0.14 : 0.48) * scale
    : floor + radius * (id === "spider" ? 0.142 : 0.173);
  const depth = flying ? 0.1 : -1.12;
  actor.position.set(x, y, depth);
  actor.scale.setScalar(radius);
  actor.rotation.y = -0.27;
  pets[id](actor, tools);
  if (flying)
    animate((t) => {
      actor.position.y = y + 0.086 * Math.sin(t * 2.45);
      actor.position.x = x + 0.036 * Math.sin(t * 1.83);
      actor.rotation.z = 0.09 * Math.sin(t * 2.1);
    });
  else if (id === "sleepycat")
    animate((t) => {
      actor.scale.y = radius * (1 + 0.036 * Math.sin(t * 2.15));
    });
  else
    animate((t) => {
      actor.rotation.y = -0.27 + 0.16 * Math.sin(t * 1.7);
    });
  return {
    orbit,
    align() {
      // Cancel the tomato's translation in scene-local coordinates.
      const dx = scene.position.x;
      const near = Math.min(1, Math.max(0, dx / (x - 0.55)));
      const rise = near * near * (3 - 2 * near);
      orbit.position.set(-dx * Math.cos(scene.rotation.y),
        flying ? (1.07 - y) * rise : 0, -dx * Math.sin(scene.rotation.y));
      orbit.rotation.y = -scene.rotation.y;
    },
    shadow(buf, w, h) {
      const cx = (0.5 + (actor.position.x) / 3.9) * w,
        cy = (0.89 + (depth - 0.1) * 0.145 / 3.14) * h;
      const rx = ((flying ? 0.29 : 0.36) * small * w) / 3.9,
        ry = (0.066 * small * h) / 3.14;
      for (
        let j = Math.max(0, Math.floor(cy - 3 * ry));
        j < Math.min(h, cy + 3 * ry);
        j++
      )
        for (
          let i = Math.max(0, Math.floor(cx - 3 * rx));
          i < Math.min(w, cx + 3 * rx);
          i++
        ) {
          const d = ((j - cy) / ry) ** 2 + ((i - cx) / rx) ** 2;
          const a = (flying ? 0.15 : 0.65) * Math.exp(-d);
          const k = 4 * (j * w + i);
          if (!buf[k + 3]) {
            buf[k] = 43;
            buf[k + 1] = 22;
            buf[k + 2] = 8;
          }
          buf[k + 3] += (255 - buf[k + 3]) * a;
        }
    },
  };
}
