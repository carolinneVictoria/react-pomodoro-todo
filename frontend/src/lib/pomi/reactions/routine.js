import { duration as durationMs } from "./catalog.js";
export function planRoutine(state, opts, idleMs, napMs) {
  const canNap = state === "idle" || state === "longBreak";
  const deadline = canNap ? (state === "idle" ? idleMs : napMs) : Infinity;
  const slots = [];
  if (state === "hungry" || state === "bored") {
    const kind = Math.random() < 0.5 ? "look" : "yawn";
    return [
      {
        kind,
        start: 3500,
        duration:
          kind === "look" ? durationMs("wondering") : durationMs("yawn"),
      },
    ];
  }
  if (!canNap && state !== "focus" && state !== "shortBreak") return slots;
  if (state === "idle") {
    const favorite = ["surprise", "shy", "stretch", "sneeze", "magic", "zen"][
      opts.stage
    ];
    const scene = {
      winter: "cold",
      night: "stars",
      cosmos: "stars",
      rain: "zen",
    }[opts.environment];
    const pool = [favorite, "sneeze", "magic", "shy", "surprise", "zen"];
    const kind = scene || pool[Math.floor(Math.random() * pool.length)];
    if (deadline > 9400)
      slots.push({
        kind,
        start: 2300,
        duration: durationMs(kind),
        contextual: true,
      });
  }
  const finalYawn = deadline - durationMs("yawn");
  const bag = Math.random() < 0.5 ? ["read", "look"] : ["look", "read"];
  let cursor = state === "focus" ? 3500 : 6000 + Math.random() * 4000;
  for (let i = 0; i < 3; i++) {
    if (i === 2 && canNap && Math.random() < 0.4) break;
    const kind =
      i < 2 ? bag[i] : !canNap && Math.random() < 0.4 ? "yawn" : bag[0];
    const duration =
      kind === "read"
        ? 10600 + Math.random() * 4400
        : kind === "look"
        ? durationMs("wondering")
        : durationMs("yawn");
    if (cursor + duration + 1600 > finalYawn || slots.at(-1)?.kind === kind)
      continue;
    slots.push({ kind, start: cursor, duration });
    cursor += duration + 3700 + Math.random() * 4200;
  }
  if (canNap && finalYawn >= 0)
    slots.push({
      kind: "yawn",
      start: finalYawn,
      duration: durationMs("yawn"),
    });
  return slots;
}
