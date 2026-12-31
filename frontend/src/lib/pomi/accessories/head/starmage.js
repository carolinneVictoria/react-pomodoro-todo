import { crescent } from "./moon.js";
import { LatheGeometry, Vector2 } from "three";

export default function starmage(parent, { group, star, mesh, young }) {
  const hat = group(parent);
  hat.position.set(0, young ? -0.055 : -0.062, -0.01);
  hat.rotation.x = -0.032;
  const turn = (profile, color) =>
    mesh(
      hat,
      new LatheGeometry(
        profile.map(([r, y]) => new Vector2(r, y)),
        64
      ),
      color,
      0,
      0,
      0
    );

  // A rolled edge with a soft crown, rounded over the unmodified leaves.
  turn(
    [
      [0, -0.082],
      [0.61, -0.105],
      [0.768, -0.121],
      [0.846, -0.115],
      [0.912, -0.09],
      [0.957, -0.049],
      [0.972, 0.006],
      [0.959, 0.066],
      [0.919, 0.109],
      [0.862, 0.133],
      [0.773, 0.143],
      [0.641, 0.137],
      [0, 0.124],
    ],
    0x37316b
  );

  const height = young ? 0.952 : 0.867;
  const profile = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return [0.71 * (1 - t) ** 0.83, 0.085 + (height - 0.085) * t];
  });
  turn(profile, 0x5357a1);
  const badge = group(hat);
  badge.position.set(0, 0.277, 0.593);
  badge.rotation.x = -0.548;
  badge.scale.setScalar(0.67);
  crescent(badge, { star, mesh });
}
