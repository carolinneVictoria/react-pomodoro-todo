// Local +Z points forwards. Phase is measured in complete left/right cycles.
export const bodyDrop = 0.068;
export const sole = -1.234 + bodyDrop;
export const ankleY = sole + 0.162;
export function stepFeet(feet, phase, amount) {
  const cycle = 2 * Math.PI * phase;
  feet.forEach((foot, i) => {
    const side = i ? 1 : -1;
    foot.position.x = side * 0.41;
    foot.rotation.y = side * 0.118;
    const a = cycle + i * Math.PI;
    const swing = Math.max(0, Math.sin(a));
    const lift = 0.112 * swing * swing * amount;
    foot.position.y = ankleY + lift;
    // Linear stance keeps the supporting foot planted. Swing returns along a cubic arc.
    const u = (((phase + i * 0.5) % 1) + 1) % 1;
    const t = u * 2;
    const forward =
      u < 0.5
        ? -0.243 + 0.486 * (-4 * t * t * t + 6 * t * t - t)
        : 0.243 - 0.486 * (t - 1);
    foot.position.z = 0.164 + forward * amount;
    foot.rotation.x = 0.23 * Math.sin(2 * a) * swing * amount;
    foot.userData.lift = lift;
  });
}

// Screen-space contact ellipses projected from the actual soles, including turn and travel.
export function paintFloor(pixels, w, h, camera, root, feet, point) {
  pixels.fill(0);
  const s = root.scale.x;
  function stamp(x, z, rx, ry, strength) {
    point
      .set(x, sole, z)
      .applyMatrix4(root.matrixWorld)
      .applyMatrix4(camera.matrixWorldInverse);
    const cx = w * (0.5 + point.x / 3.9),
      cy = h * (0.5 - point.y / 3.14);
    const dx = (w * rx * s) / 3.9,
      dy = (h * ry * s) / 3.14;
    const left = Math.max(0, Math.floor(cx - 2.6 * dx)),
      right = Math.min(w, Math.ceil(cx + 2.6 * dx));
    const bottom = Math.min(h, Math.ceil(cy + 2.6 * dy));
    for (let y = Math.max(0, Math.floor(cy - 2.6 * dy)); y < bottom; y++) {
      const row = strength * Math.exp(-(((y - cy) / dy) ** 2));
      for (let x = left; x < right; x++) {
        const i = 4 * (y * w + x);
        pixels[i] = 49;
        pixels[i + 1] = 23;
        pixels[i + 2] = 12;
        pixels[i + 3] +=
          (255 - pixels[i + 3]) * row * Math.exp(-(((x - cx) / dx) ** 2));
      }
    }
  }
  stamp(0, 0, 0.96, 0.153, 0.21);
  stamp(0, 0, 0.60, 0.078, 0.44);
  const along = Math.abs(root.matrixWorld.elements[8] / s);
  for (const foot of feet) {
    const { x, z } = foot.position,
      lift = foot.userData.lift;
    const contact = Math.exp(-lift * 17);
    stamp(
      x,
      z,
      0.31 + 0.09 * along + lift,
      0.075 + 0.25 * lift,
      0.37 * (0.5 + 0.5 * contact),
    );
    stamp(x, z, 0.227 + 0.105 * along, 0.042 - 0.009 * along, 0.83 * contact);
  }
}

// One stride advances the model by two stance lengths. Turn around off camera.
export function crossing(seconds, scale, angle) {
  const turn = 0.58,
    out = (3.75 / (scale * 0.972)) * 0.84 + turn / 2;
  const smooth = (t) => t * t * (3 - 2 * t);
  if (seconds < turn)
    return {
      yaw: angle + (90 - angle) * smooth(seconds / turn),
      walk: 0,
      travel: 0,
      phase: 0,
    };
  const elapsed = seconds - turn;
  if (elapsed >= 2 * out) return null;
  const back = elapsed >= out,
    d = Math.min(elapsed, 2 * out - elapsed);
  const u = Math.max(0, d);
  const progress = Math.min(1, u / turn);
  const fade = smooth(progress);
  // Integral of the ease curve keeps the planted sole still as speed ramps.
  const time =
    u >= turn ? u - turn / 2 : turn * (progress ** 3 - 0.5 * progress ** 4);
  const distance = (scale * 0.972 * time) / 0.84;
  const heading = back ? (angle > 90 ? 270 : -90) : 90;
  return {
    yaw: back ? angle + (heading - angle) * fade : heading,
    travel: distance,
    walk: fade,
    phase: (back ? -time : time) / 0.84,
  };
}
