import * as T from "three";
import { makeReach } from "../reach.js";
import { readingArm } from "../reading.js";
import { tapFeet } from "./dance.js";
import { stepFeet } from "../stride.js";
import { careProps } from "../care.js";
import { reactions } from "./catalog.js";
import { gaze } from "./wondering.js";
import { scanPage, moveBook, makeBook } from "./read.js";
import { swingAt, lift } from "./celebrate.js";
import { stroke } from "./pat.js";
import { sadness } from "./sad.js";
import { breathing } from "./sleep.js";
import { mouthPose } from "./yawn.js";

export function createPose({
  root,
  body,
  face,
  fruit,
  top,
  bud,
  feet,
  arms,
  eyes,
  brows,
  cheeks,
  closed,
  mouth,
  open,
  tongue,
  showMouth,
  masked,
  young,
  pot,
  width,
  details,
  updateArms,
  group,
  mesh,
  ball,
  line,
  cam,
  opts,
  refs,
  still,
  reduced,
}) {
  let renderCare, readingArms;
  const reach = makeReach(young, pot);
  const inverseBody = new T.Matrix4();
  const inverseTurn = new T.Quaternion();
  const wristRotation = new T.Quaternion();
  const wristAngles = new T.Euler();
  let volume;
  const grip = new T.Vector3();
  return function pose({
    state = "idle",
    look = 0,
    pointerY = 0,
    followWeight = 0,
    motion = "",
    seconds = 0,
    weight = 0,
    joyAge = -1,
    gesture = "",
    t = 0,
    cheer = 0,
    patting = 0,
    sad = 0,
    sleep = 0,
    blink = 1,
    curiosity = -1,
    yawn = 0,
    read = 0,
    bookTime = 0,
    fx = null,
  } = {}) {
    let [yaw, up] = gaze(curiosity),
      [eyeX, eyeY] = gaze(curiosity < 0 ? -1 : curiosity + 120);
    const curious = curiosity >= 0 || read > 0 || yawn > 0;
    if (read) {
      [eyeX, eyeY, yaw, up] = scanPage(read, bookTime);
      if (!volume)
        refs.bookMesh = volume = makeBook({ root, group, mesh, ball });
      moveBook(volume, read, bookTime, t, pot, reduced);
    }
    if (volume) volume.visible = read > 0;
    const mouthShape = mouthPose(yawn);
    if (yawn) up = mouthShape.up;
    if (fx) {
      eyeX = fx.eyeX;
      eyeY = fx.eyeY;
      yaw = eyeX * 0.4;
    }

    const calm = still || reduced(),
      clock = calm ? 0 : t;
    const p = {
      eyeX: 0,
      eyeY: 0,
      pitch: 0,
      yaw: 0,
      roll: 0,
      height: 0,
      leaves: 0,
      bud: 0,
      blush: 0,
      lids: 0,
      close: 0,
      smile: 0,
      raise: 0,
      release: 0,
      droop: 0,
      rest: 0,
      grip: 0,
      star: 0,
      round: 0,
      step: 0,
    };
    reactions[motion]?.module?.apply?.(p, {
      w: weight,
      seconds,
      clock,
      calm,
      pot,
      young,
    });
    const { droop, rest, blush: shy } = p;
    const follow =
      !calm &&
      !curious &&
      !sleep &&
      !cheer &&
      !patting &&
      !fx &&
      !motion &&
      state === "idle"
        ? followWeight
        : 0;
    eyeX += look * follow * 0.69 + p.eyeX;
    eyeY += pointerY * follow * 0.56 + p.eyeY;
    const pitch = droop * 0.116 + p.pitch;
    const celebration = swingAt(t, cheer, joyAge, pot, calm),
      petting = stroke(t, patting, look),
      down = sadness(sad);
    body.scale.y = 1 + breathing(t, sleep) + mouthShape.height;
    body.scale.y += p.height - droop * 0.043;
    body.scale.y -= fx?.squash || 0;
    if (young) face.scale.y = face.scale.x / body.scale.y;
    body.position.y = (body.scale.y - 1) * 0.85;
    body.rotation.y +=
      ((curious || fx ? yaw : look * 0.44 * (patting || follow)) +
        p.yaw +
        0.025 * Math.sin(t) -
        body.rotation.y) *
      0.15;
    body.rotation.x +=
      ((curious
        ? -up
        : sleep
        ? 0.17
        : sad
        ? down.pitch
        : state === "focus"
        ? 0.057
        : 0) -
        body.rotation.x +
        pitch) *
      0.15;
    body.rotation.z =
      p.roll +
      -yaw * 0.16 +
      up * 0.14 +
      celebration.roll +
      petting.roll +
      (0.018 - 0.013 * read) * Math.sin(t) +
      (state === "shortBreak" ? 0.061 * Math.sin(t * 2.6) : 0);
    body.position.x = -body.rotation.z * 0.61;
    body.rotation.z += fx?.lean || 0;

    top.rotation.z =
      -0.043 * Math.sin(3 * t) + petting.leaves + celebration.leaves + p.leaves;
    top.position.y = 0.643 + down.leaves + petting.lift;
    bud.rotation.z = 0.054 * Math.sin(t * 2.6) + celebration.bud + p.bud;
    if (read) {
      body.updateMatrix();
      volume.updateMatrix();
    }
    eyes.forEach((e, i) => {
      let s = i ? 1 : -1;
      e.position.x = 0.355 * s + eyeX * (masked ? 0.065 : 0.123);
      e.position.y = 0.054 + eyeY * (masked ? 0.057 : 0.143);
      // Evaluate in body space, including the round stages' independent face scale.
      const rx = fruit.scale.x;
      const x = (e.position.x * face.scale.x) / rx;
      const y =
        e.position.y * face.scale.y + face.position.y - fruit.position.y;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      let z = Math.sqrt(Math.max(0, radius * radius - x * x));
      if (!young) {
        for (let j = 0; j < 2; j++) {
          const f =
            1 -
            0.057 * y +
            0.013 * Math.cos(6 * Math.atan2(z, x)) * radius * radius;
          z = Math.sqrt(Math.max(0, (radius * f) ** 2 - x * x));
        }
      }
      e.position.z = z + 0.003;
      e.rotation.y = Math.atan2((x * face.scale.x) / rx, z);
      e.rotation.x = -Math.asin(y) - (young ? 0 : 0.045);
      e.visible = yawn < 0.19 && !cheer && !patting && !sleep;
      e.scale.y = blink;
      e.children[1].visible = blink > 0.5;
      closed[i].visible = !e.visible;
      closed[i].scale.y = cheer ? 1 : -1;
      closed[i].position.y = cheer ? 0 : 0.126;
      brows[i].visible =
        !!sad || (!cheer && !sleep && !patting && opts.expression === 3);
      brows[i].rotation.z = s * (sad ? -0.44 : 0.42);
      if (arms[i]) {
        let a = arms[i];

        lift(a, s, pot, young, width, cheer, celebration.wave);
        a.rotation.z += s * (down.arm + petting.arm);
        if (read) {
          // Convert the cover grip from book coordinates to the moving body's frame.
          grip.set(s * 0.68, 0.06, -0.208).applyMatrix4(volume.matrix);
          grip
            .add(new T.Vector3(s * 0.038, 0.017, 0.12))
            .sub(body.position)
            .applyQuaternion(body.quaternion.clone().invert())
            .divide(body.scale);
          a.position.lerp(grip, read);
          a.rotation.x += (-0.25 - a.rotation.x) * read;
          a.rotation.z += (-s * 0.43 - a.rotation.z) * read;
          a.scale.setScalar(1 - 0.21 * read);
        } else a.scale.setScalar(1);
      }
    });
    if (rest && !pot) {
      body.updateMatrix();
      inverseBody.copy(body.matrix).invert();
      inverseTurn.copy(body.quaternion).invert();
    }
    eyes.forEach((eye, i) => {
      const sign = i ? 1 : -1;
      cheeks[i].scale.set(
        0.147 + shy * 0.039,
        0.099 + shy * 0.035,
        pot ? 0.037 : 0.031
      );
      cheeks[i].material.color
        .setHex(0xffb6ab)
        .lerp(new T.Color(0xff4871), shy);
      eye.scale.y *= 1 + p.lids - 0.61 * droop;
      if (eye.scale.y < 0.5) eye.children[1].visible = false;
      if (p.close + (fx?.happy || 0) > 0.45) {
        eye.visible = false;
        closed[i].visible = true;
        closed[i].scale.y = p.smile || fx?.happy ? 1 : -1;
        closed[i].position.y = p.smile || fx?.happy ? 0 : 0.126;
      }
      const arm = arms[i];
      arm.rotation.z += sign * p.raise;
      arm.children[0].userData.bakedWeight = (1 - rest * 0.69) * (1 - read);
      if (rest && !pot) {
        grip.set(sign * 0.746, -0.507, 0.678);
        arm.position.lerp(grip.applyMatrix4(inverseBody), rest);
        arm.rotation.set(-0.19, 0, -sign * 0.245);
        arm.quaternion.premultiply(inverseTurn);
      }
    });
    if (fx) renderCare ??= careProps({ root, ball, line, group, mesh, cam });
    // Like the lower fruit, the resting wrists stay in the pot's frame.
    // Release them progressively for gestures that need the hands.
    if (pot) {
      const seated = 1 - Math.min(1, Math.max(read, cheer, p.release));
      body.updateMatrix();
      inverseBody.copy(body.matrix).invert();
      inverseTurn.copy(body.quaternion).invert();
      arms.forEach((arm, i) => {
        const side = i ? 1 : -1;
        grip.set(
          side * ((young ? 0.54 : 0.59) - 0.046 * droop),
          -0.506 + 0.023 * droop,
          0.91
        );
        arm.position.lerp(grip.applyMatrix4(inverseBody), seated);
        wristAngles.set(-1.16 + 0.09 * droop, 0, -side * 0.11);
        wristRotation.setFromEuler(wristAngles).premultiply(inverseTurn);
        arm.quaternion.slerp(wristRotation, seated);
        arm.scale.y *= 1 + 0.14 * seated;
        arm.children[0].userData.bakedWeight = 0.38 * seated;
      });
    }

    const gather = p.grip || fx?.grip;
    if (gather) {
      if (fx) {
        body.updateMatrix();
        inverseBody.copy(body.matrix).invert();
      }
      arms.forEach((arm, i) => {
        const side = i ? 1 : -1;
        if (fx) {
          grip
            .set(
              side * (0.155 + 0.14 * fx.left),
              -0.232 - 0.12 * fx.left + fx.biteLift,
              1.292
            )
            .applyMatrix4(inverseBody);
        } else grip.set(side * p.target[0], p.target[1], p.target[2]);
        reach(arm, side, grip, gather);
      });
    }
    if (read)
      readingArms ??= arms.map((arm, i) =>
        readingArm(arm, i ? 1 : -1, pot, young)
      );
    readingArms?.forEach(({ fit }) => fit(body, volume, read));
    renderCare?.(fx ? gesture : "", fx, seconds, calm);
    details(joyAge, shy, p.star, clock, calm);
    if (!pot) {
      const walk = opts.walk ?? 0,
        phase = opts.phase ?? 0;
      stepFeet(feet, phase, walk);
      if (!walk) tapFeet(feet, celebration.step || p.step);
      const swing = Math.sin(phase * 2 * Math.PI) * walk;
      body.position.x -= 0.068 * swing;
      body.rotation.z += 0.053 * swing;
      body.position.y += 0.041 * swing * swing;
      arms.forEach(
        (a, i) =>
          (a.rotation.x +=
            (i ? 1 : -1) * 0.39 * walk * Math.cos(phase * 2 * Math.PI))
      );
    }
    updateArms(read, readingArms);
    mouth.visible = showMouth && !cheer && !sleep && yawn < 0.1;
    // A negative scale flips winding and hides the front of this thin tube.
    mouth.rotation.z = down.frown || droop ? Math.PI : 0;
    mouth.scale.y = droop ? 0.65 : 1;
    open.visible = showMouth && !!(cheer || sleep || yawn >= 0.1);
    open.scale.x = yawn ? mouthShape.x : sleep ? 0.047 : 0.133;
    open.scale.y = yawn ? mouthShape.y : sleep ? 0.062 : 0.102;
    tongue.visible = showMouth && (!!cheer || mouthShape.tongue);
    tongue.position.y = yawn ? -0.192 : -0.159;
    if (p.round > 0.15) {
      mouth.visible = false;
      open.visible = showMouth;
      open.scale.x = 0.068;
      open.scale.y = 0.098;
    }
    if (fx?.ball && fx.happy > 0.32) {
      mouth.visible = false;
      open.visible = tongue.visible = showMouth;
    }
    if (fx?.chew) {
      mouth.visible = false;
      open.visible = showMouth;
      open.scale.x = 0.11;
      open.scale.y = fx.chew;
    }
  };
}
