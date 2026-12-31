import { ease, pulse } from "./math.js";
export function care(t, plant, calm) {
  const start = ease(t / 0.42);
  // Shorter flights after each impact, with constant gravity.
  const time = Math.max(0, t - 0.12);
  const landings = [0, 0.9, 1.64, 2.2];
  let height = 0,
    impact = 0;
  for (let i = 1; i < landings.length; i++) {
    const from = landings[i - 1],
      to = landings[i];
    if (time >= from && time < to) height = 3.15 * (time - from) * (to - time);
    impact += pulse(time, to, 0.049) * (1.24 - i * 0.24);
  }
  const x = calm ? 0 : (plant ? 1.15 : 1.51) * (2 * ease(t / 2.62) - 1);
  const size = 0.88 * ease(t / 0.22) * ease((2.67 - t) / 0.31);
  const follow = calm ? 0 : start * ease((2.63 - t) / 0.46);
  return {
    ball: { x, size, height: calm ? 0 : height, impact: calm ? 0 : impact },
    happy: ease((t - 2.36) / 0.26) * ease((3.25 - t) / 0.24),
    eyeX: follow * x * 0.37,
    eyeY: follow * (height * 0.55 - 0.54),
    lean: 0,
    squash: 0,
    chew: 0,
  };
}
