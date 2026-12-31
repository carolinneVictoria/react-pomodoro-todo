import { ease, pulse } from "./math.js";
export const bites = [0.93, 1.45, 1.97];
export function care(t, plant, calm) {
  const start = ease(t / 0.42),
    end = ease((3.25 - t) / 0.46);
  const energy = calm ? 0 : start * end;
  const happy = energy * ease((t - 2.22) / 0.31);
  if (plant) {
    const pour = ease((t - 0.32) / 0.38) * ease((2.35 - t) / 0.5);
    return {
      pour,
      energy,
      happy,
      eyeX: -0.46 * energy * pour,
      eyeY: energy * pour * (0.31 - 0.54 * ease((t - 0.66) / 0.94)),
      lean: -0.066 * energy * pour,
      squash: 0,
      chew: 0,
    };
  }
  const nibble = bites.reduce((sum, c) => sum + pulse(t, c, 0.12), 0);
  const left =
    1 - bites.reduce((sum, c) => sum + ease((t - c + 0.08) / 0.23), 0) / 3;
  const approach = ease(t / 0.78);
  return {
    approach,
    left,
    biteLift: 0.078 * nibble * energy,
    grip: energy * approach * ease((2.57 - t) / 0.41),
    energy,
    happy,
    eyeX: energy * 0.41 * (1 - approach),
    eyeY: -0.31 * energy * (1 - happy),
    lean: 0.035 * energy * Math.sin(t * 5),
    squash: 0.036 * nibble * energy,
    chew: calm
      ? 0
      : ease((t - 0.39) / 0.33) *
        ease((2.28 - t) / 0.31) *
        (0.112 - 0.087 * nibble),
  };
}
