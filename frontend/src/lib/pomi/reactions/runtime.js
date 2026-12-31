import * as T from "three";
import { reactions, duration as durationMs } from "./catalog.js";
import { ease } from "./math.js";
import { createAffection } from "./pat.js";
import { drawSleep } from "./sleep.js";
import { planRoutine } from "./routine.js";

export function createReactions({
  now,
  pet,
  scene,
  cam,
  opts,
  ctx,
  W,
  H,
  refs,
  group,
  mesh,
  ball,
  reduced,
  host,
  sound,
  still,
  onPat,
  onBusyChange,
  idleMs,
  napMs,
  walking,
}) {
  const { showPat, reset } = createAffection({
    scene,
    group,
    mesh,
    ball,
    opts,
    reduced,
  });
  let patStart = 0,
    sleepingSince = 0,
    stop = false;
  const pin = new T.Vector3();
  let pointerUntil = 0,
    pointerY = 0;
  let motion = "",
    weight = 0,
    seconds = 0;
  let look = 0,
    last = now(),
    love = 0,
    joy = 0,
    state = "idle";
  let curiousAt = -Infinity,
    asleep = false;
  // A single clock owns manual gestures. Ignore extra input rather than queueing it.
  const recovery = 750;
  let gesture = "",
    actionStart = 0,
    busyUntil = 0,
    releaseTimer;
  function release() {
    clearTimeout(releaseTimer);
    busyUntil = 0;
    pet.disabled = false;
    onBusyChange?.(false);
  }
  function action(name) {
    const start = now();
    if (still || stop || start < busyUntil || walking()) return false;
    wake();
    hadBook = false;
    puffOut = -Infinity;
    love = joy = 0;
    actionStart = start;
    busyUntil = start + durationMs(name) + recovery;
    // Schedule a fresh routine only after the full animation and recovery.
    last = busyUntil;
    pet.disabled = true;
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(release, busyUntil - start);
    onBusyChange?.(true);
    if (name === "pat") {
      onPat?.();
      patStart = start;
      love = start + durationMs("pat");
      sound.play("pat");
    } else if (name === "celebrate") {
      joy = start + durationMs("celebrate");
      sound.play("celebrate");
    } else if (name === "wondering") {
      curiousAt = start;
    } else gesture = name;
    return true;
  }
  const wondering = () => action("wondering");
  const pat = () => action("pat");
  const celebrate = () => action("celebrate");
  // Build the routine once after each interaction, never once per frame.
  let lonely = false;
  let routine = null,
    activeMotion = false;
  function wake() {
    routine = null;
    gesture = "";
    curiousAt = -Infinity;
    last = now();
  }
  function setState(s) {
    if (s === "wondering") return wondering();
    const rising = asleep && s !== "sleep";
    state = s;
    // Let the running animation finish even if a care meter changes mid-frame.
    if (now() < busyUntil) {
      routine = null;
      return;
    }
    tilt = pressure = love = joy = 0;
    wake();
    if (rising && !reduced() && !["hungry", "bored", "sad"].includes(s))
      action("stretch");
  }
  if (!still) {
    pet.onpointerdown = sound.unlock;
    pet.onclick = () => {
      if (asleep && state !== "sleep" && !reduced()) action("stretch");
      else pat();
    };
    pet.onpointermove = (e) => {
      let r = pet.getBoundingClientRect();
      look = (e.clientX - r.left) / r.width - 0.5;
      pointerUntil = now() + 1650;
      pointerY = 0.5 - (e.clientY - r.top) / r.height;
      if (e.buttons) pat();
    };
    pet.onpointerleave = () => {
      look = pointerUntil = 0;
    };
  }
  let next = 2,
    tilt = 0,
    pressure = 0;
  let exitPlayed = true,
    hadBook = false,
    puffOut = -Infinity;
  const bookCenter = new T.Vector3();
  function paint(pose, renderer, stopReaction) {
    const { wink, sleepFace } = refs;
    let t = still ? 0 : now() / 1000,
      cheer = now() < joy,
      patting = now() < love;
    const elapsed = now() - last;
    let auto = stopReaction;
    if (
      elapsed >= 0 &&
      !walking() &&
      !still &&
      !reduced() &&
      !cheer &&
      !patting &&
      opts.expression !== 4
    ) {
      if (!routine) routine = planRoutine(state, opts, idleMs, napMs);
      auto = routine.find(
        (a) => elapsed >= a.start && elapsed < a.start + a.duration
      );
      if (
        ["focus", "shortBreak", "hungry", "bored"].includes(state) &&
        elapsed > 75000
      ) {
        last = now();
        routine = null;
      }
    }
    const age = (now() - actionStart) / 1000;
    if (age >= durationMs(gesture) / 1000) gesture = "";

    const fx =
      reactions[gesture]?.module?.care?.(age, opts.stage < 3, reduced()) ??
      null;
    const directLook = now() - curiousAt < durationMs("wondering");
    if (gesture || directLook) auto = null;
    if (auto && auto.contextual && !auto.sampled) {
      const music = document.querySelector("audio[data-pomyo-music]");
      if (music && !music.paused) auto.kind = "dance";
      auto.sampled = true;
    }
    const ageAuto = stopReaction?.age ?? (auto ? (elapsed - auto.start) / 1000 : 0);
    const curiosity = directLook
      ? now() - curiousAt
      : auto?.kind === "look"
      ? ageAuto * 1000
      : -1;
    const bookTime = gesture === "read" ? age : ageAuto;
    const length =
      gesture === "read"
        ? durationMs("read") / 1000
        : (auto?.duration || 0) / 1000;
    const read =
      gesture === "read" || auto?.kind === "read"
        ? reactions.read.module.progress(bookTime, length, ease)
        : 0;
    const yTime =
      gesture === "yawn" ? age : auto?.kind === "yawn" ? ageAuto : 0;
    const yawn = reactions.yawn.module.progress(
      yTime,
      durationMs("yawn") / 1000,
      ease
    );
    activeMotion = !!auto;
    let sleep =
      !walking() &&
      !read &&
      !yawn &&
      curiosity < 0 &&
      !cheer &&
      !patting &&
      now() >= busyUntil &&
      (state === "sleep" ||
        (state === "idle" && now() - last > idleMs) ||
        (state === "longBreak" && now() - last > napMs));
    if (sleep && !asleep) sleepingSince = now();
    if (sleep && !asleep && !still && !host.hidden) sound.play("sleep");
    asleep = sleep;
    // Only fill gaps in the routine. Never override a gesture, sleep or a celebration.
    const missing =
      lonely &&
      !walking() &&
      !auto &&
      !gesture &&
      !directLook &&
      !sleep &&
      !cheer &&
      !patting &&
      elapsed > 0 &&
      state !== "sad" &&
      !reduced();
    const phase = elapsed % 24000;
    const wistful = missing && phase < 6500;
    const slouch =
      missing && !wistful ? (phase < 15000 ? "bored" : "hungry") : "";
    let sad =
      !fx &&
      !read &&
      !yawn &&
      curiosity < 0 &&
      !sleep &&
      !cheer &&
      !patting &&
      (wistful ||
        state === "sad" ||
        (opts.expression === 4 && !gesture && state === "idle"));
    if (t > next + 0.185) next = t + 2 + Math.random() * 3;
    let blink =
      1 -
      0.95 *
        Math.max(
          0,
          Math.sin(Math.PI * Math.min(1, Math.max(0, (t - next) / 0.185)))
        );
    tilt += (Number(cheer) - tilt) * (cheer ? 0.32 : 0.24);
    pressure += (Number(patting) - pressure) * (patting ? 0.34 : 0.25);
    if (tilt < 0.04) tilt = 0;
    if (pressure < 0.04) pressure = 0;
    const selected = { 5: "happy", 6: "surprise", 7: "shy", 8: "zen" }[
      opts.expression
    ];
    const persistent =
      state === "hungry" || state === "bored" ? state : selected;
    const busy =
      sleep || cheer || patting || fx || read || yawn || curiosity >= 0 || sad;
    motion = busy ? "" : gesture || auto?.kind || slouch || persistent || "";
    seconds = gesture ? age : ageAuto;
    weight =
      gesture || auto
        ? ease(seconds / 0.43) *
          ease(
            ((gesture ? durationMs(gesture) : auto.duration) / 1000 - seconds) /
              0.48
          )
        : 1;
    if (slouch) {
      const start = phase < 15000 ? 6500 : 15000;
      const end = phase < 15000 ? 15000 : 24000;
      weight *= ease((phase - start) / 550) * ease((end - phase) / 550);
    }

    pose({
      t,
      cheer: tilt,
      patting: pressure,
      sad: +sad,
      sleep: +sleep,
      blink: opts.expression === 2 && curiosity < 0 ? 0.36 : blink,
      curiosity,
      yawn,
      read,
      bookTime,
      fx,
      state,
      look,
      pointerY,
      followWeight: Math.max(0, Math.min(1, (pointerUntil - now()) / 550)),
      motion,
      seconds,
      weight,
      joyAge: joy ? durationMs("celebrate") / 1000 - (joy - now()) / 1000 : -1,
      gesture,
    });
    if (opts.expression === 1 && !sleep && !cheer && !patting && !motion)
      wink.scale.y = 0.11;
    if (opts.expression === 1 && !sleep && !cheer && !patting && !motion)
      wink.children[1].visible = false;
    // corações ao terminar de comer, sem a luva
    const fed = gesture === "eat" && age > 2.2;
    showPat(
      patting || fed,
      patting ? (now() - patStart) / 1000 : age - 2.2,
      patting ? (love - now()) / 1000 : durationMs("eat") / 1000 - age,
      patting,
      look
    );

    renderer.render(fx?.ball);
    if (!still && !reduced()) {
      if (motion === "sneeze" && seconds >= 1.31 && seconds < 1.92) {
        pin
          .set(0, -0.12, 1.05)
          .applyMatrix4(sleepFace.matrixWorld)
          .applyMatrix4(cam.matrixWorldInverse);
        drawPuff(seconds - 1.31, false, pin);
      }
      if (read) {
        if (!hadBook) {
          sound.puff();
          exitPlayed = false;
        }
        bookCenter
          .setFromMatrixPosition(refs.bookMesh.matrixWorld)
          .applyMatrix4(cam.matrixWorldInverse);
        puffOut = now() + 1000 * (length - bookTime - 0.29);
        if (bookTime < 0.61) drawPuff(bookTime);
      } else if (hadBook && puffOut > now()) {
        // A tap can close the book early.
        puffOut = now();
      }
      const exitAge = (now() - puffOut) / 1000;
      if (exitAge >= 0 && exitAge < 0.61) {
        if (!exitPlayed) {
          sound.puff(true);
          exitPlayed = true;
        }
        drawPuff(exitAge, true);
      }
    }
    hadBook = read > 0;

    if (sleep && !still)
      drawSleep(t, {
        ctx,
        W,
        H,
        cam,
        opts,
        pin,
        sleepFace,
        now,
        sleepingSince,
        reduced,
      });
  }
  function drawPuff(age, departing = false, center = bookCenter) {
    const u = age / 0.61,
      fade = Math.sin(Math.PI * u) ** 0.7;
    const sneeze = center !== bookCenter;
    const scale =
      opts.stage < 3
        ? [0.555, 0.605, 0.65][opts.stage]
        : [0.77, 0.888, 1][opts.stage - 3];
    ctx.save();
    ctx.scale(W / 620, H / 500);
    ctx.translate(310 + (center.x * 620) / 3.9, 250 - (center.y * 500) / 3.14);
    if (sneeze) {
      ctx.translate(0, scale * (12 + 72 * u));
      ctx.scale(0.74, 0.74);
    }
    ctx.scale(scale, scale);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        let x =
          side *
          ((departing ? 9 + 106 * u * u : 26 + 112 * (1 - (1 - u) ** 2)) +
            Math.sin(j * 4) * 15);
        let y = (j - 2) * (7 + u * 22) - u * 22;
        if (sneeze) {
          x = side * (6 + u * 58 + Math.sin(j * 4) * 16);
          y = (j - 2) * (4 + u * 10) + Math.sin(j * 2) * 7;
        }
        ctx.globalAlpha = fade * 0.95;
        ctx.fillStyle = j % 2 ? "#fff7da" : "#fffef8";
        ctx.beginPath();
        ctx.arc(
          x,
          y,
          ((sneeze ? 21 : departing ? 21 : 15) + 6 * Math.cos(j * 4)) * fade,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      if (sneeze) continue;
      ctx.fillStyle = "#ffda65";
      ctx.save();
      ctx.translate(side * (94 + 74 * u), -58 * u);
      ctx.scale(12 * fade, 17 * fade);
      ctx.beginPath();
      ctx.moveTo(0, -1);
      for (let j = 0; j < 4; j++) {
        ctx.quadraticCurveTo(0.1, -0.1, 1, 0);
        ctx.rotate(Math.PI / 2);
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  return {
    paint,
    reset,
    refresh() {
      routine = null;
    },
    startWalk() {
      state = "idle";
      wake();
    },
    endWalk() {
      last = now();
    },
    destroy() {
      stop = true;
      clearTimeout(releaseTimer);
    },
    active() {
      return !!(
        walking() ||
        asleep ||
        now() - puffOut < 610 ||
        activeMotion ||
        gesture ||
        tilt > 0 ||
        pressure > 0 ||
        now() < love ||
        now() < joy ||
        now() - curiousAt < durationMs("wondering")
      );
    },
    api: {
      react(name) {
        if (now() < busyUntil) return false;
        state = "idle";
        return action(name);
      },
      yawn: () => action("yawn"),
      read: () => action("read"),
      eat: () => action("eat"),
      play: () => action("play"),
      wondering,
      setLonely(value) {
        lonely = value;
      },
      setMuted: sound.setMuted,
      setState,
      pat,
      wake,
      celebrate,
    },
  };
}
