import { headClearance } from "../accessories/placement.js";
export function breathing(t, sleep) {
  return Math.sin(t * (sleep ? 1.5 : 2.55)) * 0.01 - sleep * 0.045;
}
export function drawSleep(
  t,
  { ctx, W, H, cam, opts, pin, sleepFace, now, sleepingSince, reduced }
) {
  const age = (now() - sleepingSince) / 1000;
  const calm = reduced();
  const scale = sleepFace.matrixWorld.elements;
  const size = Math.hypot(scale[0], scale[1], scale[2]);
  function project(x, y, z) {
    pin
      .set(x, y, z)
      .applyMatrix4(sleepFace.matrixWorld)
      .applyMatrix4(cam.matrixWorldInverse);
    return [310 + (pin.x * 620) / 3.9, 250 - (pin.y * 500) / 3.14];
  }
  ctx.save();
  ctx.scale(W / 620, H / 500);
  const [sx, sy] = project(headClearance(opts.head).sleepX, 0.41, 0);
  ctx.lineJoin = "round";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 3; i++) {
    const elapsed = age - i * 0.86;
    if (elapsed < 0 && !calm) continue;
    const u = calm ? 0.22 + i * 0.29 : (elapsed / 2.58) % 1;
    ctx.save();
    ctx.globalAlpha = calm ? 1 : Math.min(1, u * 7, (1 - u) * 5);
    ctx.translate(
      Math.min(277 + 310, sx + size * (50 * u + 8 * Math.sin(6 * u))),
      Math.max(34, sy - (87 + 50 * size) * u)
    );
    ctx.rotate(-0.2 + 0.34 * u);
    ctx.font =
      "900 " +
      Math.round((24 + 30 * u) * (0.68 + 0.32 * size)) +
      "px system-ui, sans-serif";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#fff5ec";
    ctx.fillStyle = "#743964";
    const letter = u < 0.36 ? "z" : "Z";
    ctx.strokeText(letter, 0, 0);
    ctx.fillText(letter, 0, 0);
    ctx.restore();
  }
  if (age > 1.7) {
    const growth = Math.min(1, (age - 1.7) / 1.1);
    const breath = calm ? 0.65 : (1 + Math.sin(1.5 * t)) * 0.5;
    const r =
      (calm ? 1 : growth * growth * (3 - 2 * growth)) *
      size *
      (20 + 19 * breath);
    if (r > 0.7) {
      const [x, y] = project(0.022, -0.045, 1.06);
      ctx.translate(x + r * 0.73, y + r * 0.56);
      ctx.scale(r, r);
      const gloss = ctx.createRadialGradient(-0.26, -0.35, 0.06, 0, 0, 1);
      gloss.addColorStop(0, "rgba(243,254,255,.50)");
      gloss.addColorStop(0.57, "rgba(166,224,250,.29)");
      gloss.addColorStop(0.9, "rgba(138,207,248,.52)");
      gloss.addColorStop(1, "rgba(242,255,255,.85)");
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fillStyle = gloss;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.9)";
      ctx.lineWidth = 0.055;
      ctx.stroke();
      ctx.lineCap = "round";
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, 0.73, 3.7, 4.32);
      ctx.stroke();
      ctx.lineWidth = 0.075;
      ctx.beginPath();
      ctx.arc(0, 0, 0.78, 0.52, 1.04);
      ctx.stroke();
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(-0.76, -0.16, 0.073, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
