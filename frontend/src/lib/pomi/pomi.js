import { ballShadow, carePose, careProps } from "./care.js";
import { addDetails } from "./extras.js";
import {vertices, indices} from './glove.js';
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { effects } from "./effects.js";
import bakedLight from "./light.js";
import * as T from "three";
export const catalog = {
  head: [
    "Nenhum",
    "Laço",
    "Chapéu de palha",
    "Flor",
    "Coroa",
    "Gorro",
    "Fones", "Cowboy", "Coelhinho", "Boina", "Presilha estrela"
  ],
  face: ["Nenhum", "Óculos redondos", "Bigode", "Óculos escuros", "Máscara", "Gatinho", "Monóculo", "Curativo", "Óculos menta"],
  color: ["Clássica", "Pêssego", "Lavanda", "Outono", "Pomodoro", "Menta", "Mirtilo", "Framboesa", "Baunilha"],
  expression: ["Padrão", "Piscando", "Sonolento", "Determinado", "Triste", "Radiante", "Surpreso", "Envergonhado", "Zen"],
  scene: ["Nenhum", "Jardim", "Sala", "Quarto", "Praia", "Inverno", "Noite", "Bosque", "Docelândia", "Chuvinha", "Cosmos"],
  stage: [
    "Semente",
    "Broto",
    "Mudinha",
    "Tomatinho bebê",
    "Tomatinho",
    "Tomatão",
  ],
};
export const stageIds = [0, 1, 2, 3, 4, 5];
export const milestones = [0, 2, 5, 10, 15, 20];
export const stageFor = (n) =>
  stageIds[Math.max(0, milestones.filter((x) => x <= n).length - 1)];
const base = document.currentScript?.src;
export function createPet(
  host,
  {
    audioContext,
    muted = false,
    backdropHost = null,
    onBusyChange,
    onPat,
    idleMs = 60000,
    napMs = 8000,
    size = 620,
    still = false,
    scenesUrl = base ? new URL("scenes.png", base).href : "scenes.png",
    winterUrl = base
      ? new URL("worlds/5-wide.webp", base).href
      : "worlds/5-wide.webp",
    gardenUrl = base ? new URL("garden.png", base).href : "garden.png",
    appearance = {},
    bakeLight = null,
    standardFit = false,
  } = {},
) {
  const now = Date.now,
    pet = document.createElement(still ? "div" : "button");
  if (!still) {
    pet.type = "button";
    pet.setAttribute("aria-label", "Fazer carinho no Pomyo");
  }
  pet.style.cssText =
    "position:relative;display:block;width:100%;aspect-ratio:1.24;padding:0;border:none;background:transparent;cursor:pointer;touch-action:manipulation;border-radius:inherit;overflow:hidden";
  pet.innerHTML =
    '<canvas style="display:block;width:100%;height:100%;position:absolute;inset:0"></canvas>';
  host.append(pet);
  const canvas = pet.firstChild;
  let pointerUntil = 0, pointerY = 0;
  let motion = "", weight = 0, seconds = 0;
  let look = 0,
    last = now(),
    love = 0,
    joy = 0,
    state = "idle",
    frame,
    stop = false,
    opts = { head: 0, face: 0, color: 0, expression: 0, scene: 0, stage: 5 };
  const sound = effects(audioContext, muted || still);
  let curiousAt = -Infinity,
    asleep = false;
  const reduced = () =>
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  // A single clock owns manual gestures. Ignore extra input rather than queueing it.
  const durations = { read: 12000, wondering: 4710, pat: 1900, celebrate: 3000 };
  const recovery = 750;
  let gesture = "", actionStart = 0, busyUntil = 0, releaseTimer;
  function release() {
    clearTimeout(releaseTimer);
    busyUntil = 0;
    pet.disabled = false;
    onBusyChange?.(false);
  }
  function action(name) {
    const start = now();
    if (still || stop || start < busyUntil) return false;
    wake();
    hadBook = false;
    puffOut = -Infinity;
    love = joy = 0;
    actionStart = start;
    busyUntil = start + (durations[name] ?? 3250) + recovery;
    // Schedule a fresh routine only after the full animation and recovery.
    last = busyUntil;
    pet.disabled = true;
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(release, busyUntil - start);
    onBusyChange?.(true);
    if (name === "pat") {
      onPat?.();
      patStart = start;
      love = start + durations.pat;
      sound.play("pat");
    } else if (name === "celebrate") {
      joy = start + durations.celebrate;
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
  function plan() {
    const canNap = state === "idle" || state === "longBreak";
    const deadline = canNap ? (state === "idle" ? idleMs : napMs) : Infinity;
    const slots = [];
    if (state === "hungry" || state === "bored") {
      const kind = Math.random() < 0.5 ? "look" : "yawn";
      return [{ kind, start: 3500, duration: kind === "look" ? 4710 : 3250 }];
    }
    if (!canNap && state !== "focus" && state !== "shortBreak") return slots;
    if (state === "idle") {
      const favorite = ["surprise", "shy", "stretch", "sneeze", "magic", "zen"][opts.stage];
      const scene = { winter: "cold", night: "stars", cosmos: "stars", rain: "zen" }[opts.environment];
      const pool = [favorite, "sneeze", "magic", "shy", "surprise", "zen"];
      const kind = scene || pool[Math.floor(Math.random()*pool.length)];
      if (deadline > 9400) slots.push({kind, start: 2300, duration: 3250, contextual: true});
    }
    const finalYawn = deadline - 3250;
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
            ? 4710
            : 3250;
      if (cursor + duration + 1600 > finalYawn || slots.at(-1)?.kind === kind)
        continue;
      slots.push({ kind, start: cursor, duration });
      cursor += duration + 3700 + Math.random() * 4200;
    }
    if (canNap && finalYawn >= 0)
      slots.push({ kind: "yawn", start: finalYawn, duration: 3250 });
    return slots;
  }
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
    if (rising && !reduced() && !["hungry","bored","sad"].includes(s)) action("stretch");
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
      pointerUntil = now()+1650;
      pointerY = 0.5 - (e.clientY-r.top)/r.height;
      if (e.buttons) pat();
    };
    pet.onpointerleave = () => { look = pointerUntil = 0; };
  }
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1.95, 1.95, 1.57, -1.57, 0.1, 30);
  cam.position.set(0, 1.32, 9);
  cam.lookAt(0, 0, 0);
  function group(parent) {
    let g = new T.Group();
    parent.add(g);
    return g;
  }
  function mesh(parent, geo, c, x, y, z, shine = 0) {
    let o = new T.Mesh(
      geo,
      new T.MeshPhongMaterial({
        color: c,
        specular: new T.Color(shine, shine * 0.8, shine * 0.6),
        shininess: 26,
      }),
    );
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function ball(parent, c, x, y, z, a, b, d, shine = 0.02) {
    let o = mesh(parent, new T.SphereGeometry(1, 22, 16), c, x, y, z, shine);
    o.scale.set(a, b, d);
    return o;
  }
  function line(parent, c, r, ...pts) {
    return mesh(
      parent,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
        24,
        r,
        12,
      ),
      c,
      0,
      0,
      0,
    );
  }
  const dark = 0x6a3023,
    green = 0x95b83f,
    gold = 0xffbb31,
    rose = 0xf45073;
  function flower(g, x, y, z) {
    for (let i = 0; i < 5; i++) {
      let a = i * 1.257;
      ball(
        g,
        0xffdb42,
        x + 0.138 * Math.cos(a),
        y + 0.138 * Math.sin(a),
        z,
        0.096,
        0.096,
        0.052,
      );
    }
    ball(g, 0xff9130, x, y, z + 0.055, 0.094, 0.094, 0.065);
  }
  function hat(g, h, fitted) {
    if (h === 1) {
      for (let s of [-1, 1])
        ball(g, rose, s * 0.205, 0.15, 0.475, 0.223, 0.187, 0.126).rotation.z =
          s * 0.27;
      ball(g, 0xff8393, 0, 0.14, 0.58, 0.113, 0.116, 0.095);
    }
    if (h === 2) {
      // Each course follows the curved brim. A staggered relief catches the light like woven straw.
      const straw = group(g);
      straw.rotation.z = -0.131;
      straw.scale.y = 0.91;
      straw.position.set(0.014, -0.011, 0);
      const bend = (x, z) => -0.323 * x * x + 0.19 * z + 0.024 * z * z;
      function rows(profile, clr, weave) {
        const positions = [],
          colors = [],
          indices = [],
          seg = 128;
        for (let j = 0; j < profile.length; j++) {
          let [radius, height] = profile[j];
          for (let i = 0; i < seg; i++) {
            let a = (i * 2 * Math.PI) / seg,
              u = 32 * a + j * 1.24;
            let relief = weave ? 0.007 * Math.cos(u) : 0;
            let x = (radius + relief) * Math.sin(a),
              z = (radius + relief) * Math.cos(a);
            let y = height + bend(x, z) + relief;
            positions.push(x, y, z);
            const c = new T.Color(clr).multiplyScalar(
              weave
                ? 0.91 + 0.085 * Math.cos(u) + 0.026 * Math.sin(a * 11 + j)
                : 1,
            );
            colors.push(c.r, c.g, c.b);
            let k = j * seg + i,
              m = j * seg + ((i + 1) % seg);
            if (j) indices.push(k - seg, m - seg, k, m - seg, m, k);
          }
        }
        let geo = new T.BufferGeometry();
        geo.setAttribute(
          "position",
          new T.Float32BufferAttribute(positions, 3),
        );
        geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        mesh(straw, geo, clr, 0, 0, 0, 0.014);
      }
      rows(
        [
          [0.51, 0.06],
          [0.67, 0.064],
          [1.06, 0.026],
          [1.15, 0.04],
          [1.193, 0.106],
          [1.165, 0.153],
          [1.105, 0.184],
          [1.04, 0.194],
          [1.013, 0.203],
          [0.985, 0.219],
          [0.94, 0.202],
          [0.917, 0.222],
          [0.866, 0.225],
          [0.84, 0.214],
          [0.795, 0.228],
          [0.735, 0.231],
          [0.6, 0.228],
          [0.51, 0.215],
        ],
        0xffda93,
        true,
      );
      rows(
        [
          [0.77, 0.189],
          [0.77, 0.282],
          [0.735, 0.373],
          [0.7, 0.402],
          [0.67, 0.467],
          [0.598, 0.549],
          [0.55, 0.565],
          [0.515, 0.604],
          [0.436, 0.648],
          [0.354, 0.661],
          [0.28, 0.691],
          [0.15, 0.703],
          [0, 0.709],
        ],
        0xffda8a,
        true,
      );
      rows(
        [
          [0.787, 0.237],
          [0.797, 0.252],
          [0.783, 0.302],
          [0.765, 0.369],
          [0.74, 0.39],
          [0.714, 0.388],
        ],
        0xff8193,
        false,
      );

      // Rolled edge and diagonal straw stitches, anchored to the same bent surface.
      function strip(r, y, width, color, frequency, amount) {
        const pts = [];
        for (let i = 0; i <= 200; i++) {
          const a = (i * Math.PI) / 100,
            rr = r + amount * Math.sin(frequency * a);
          let x = rr * Math.sin(a),
            z = rr * Math.cos(a);
          pts.push(
            new T.Vector3(
              x,
              y + bend(x, z) + amount * Math.cos(frequency * a),
              z,
            ),
          );
        }
        mesh(
          straw,
          new T.TubeGeometry(
            new T.CatmullRomCurve3(pts, true),
            230,
            width,
            6,
            true,
          ),
          color,
          0,
          0,
          0,
          0.008,
        );
      }
      strip(1.125, 0.111, 0.08, 0xffdb89, 40, 0.011);
      strip(1.158, 0.142, 0.03, 0xf8c474, 40, -0.012);
      strip(0.68, 0.439, 0.018, 0xf3bb5e, 26, 0.01);
      strip(0.6, 0.535, 0.019, 0xffdc84, 23, 0.01);
      strip(0.476, 0.62, 0.016, 0xffda81, 20, 0.01);
    }
    if (h === 3) flower(g, 0.447, 0.052, 0.48);
    if (h === 4) {
      // A continuous hollow crown with a lower valley facing the camera.
      const pos = [],
        idx = [],
        steps = 96,
        peaks = 6;
      for (let i = 0; i < steps; i++) {
        const a = (i * 2 * Math.PI) / steps,
          u = (0.5 - 0.5 * Math.cos(peaks * a)) ** 1.55;
        const rows = [
          [0.392, 0.11],
          [0.437, 0.11],
          [0.464, 0.269],
          [0.49 + 0.058 * u, 0.344 + 0.234 * u],
          [0.435 + 0.058 * u, 0.344 + 0.234 * u],
          [0.403, 0.269],
        ];
        for (const [r, y] of rows)
          pos.push(r * Math.sin(a), y, r * Math.cos(a));
        for (let j = 0; j < 6; j++) {
          const a = i * 6 + j,
            b = ((i + 1) % steps) * 6 + j,
            c = i * 6 + ((j + 1) % 6),
            d = ((i + 1) % steps) * 6 + ((j + 1) % 6);
          idx.push(a, b, c, b, d, c);
        }
      }
      const ring = new T.BufferGeometry();
      ring.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      ring.setIndex(idx);
      ring.computeVertexNormals();
      mesh(g, ring, gold, 0, 0, 0, 0.05);
      mesh(
        g,
        new T.TorusGeometry(0.44, 0.033, 10, 56),
        0xffce54,
        0,
        0.143,
        0,
      ).rotation.x = 1.57;
      for (let i = 0; i < peaks; i++) {
        let a = ((i + 0.5) * Math.PI * 2) / peaks;
        ball(
          g,
          0xffdb64,
          0.52 * Math.sin(a),
          0.573,
          0.52 * Math.cos(a),
          0.058,
          0.058,
          0.058,
        );
      }
      ball(g, rose, 0, 0.243, 0.478, 0.078, 0.083, 0.045);
    }
    if (h === 5) {
      const knit = mesh(
        g,
        new T.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.515),
        0x759fe6,
        0,
        0.12,
        0,
        0.02,
      );
      knit.scale.set(0.727, 0.45, 0.67);
      mesh(
        g,
        new T.TorusGeometry(0.664, 0.102, 12, 60),
        0xffefd5,
        0,
        0.117,
        0,
      ).rotation.x = 1.57;
      ball(g, 0xffefd5, 0, 0.585, 0, 0.155, 0.155, 0.155);
    }
    if (h === 6) {
      line(
        g,
        0x734faa,
        0.064,
        ...Array.from({ length: 15 }, (_, i) => [
          1.17 * Math.cos((i * Math.PI) / 14),
          (fitted ? 1.12 : 1.27) * Math.sin((i * Math.PI) / 14) - 0.795,
          0.02 - 0.21 * Math.sin((i * Math.PI) / 14) ** 2,
        ]),
      );
      for (let s of [-1, 1]) {
        ball(g, 0x6750ac, 1.16 * s, -0.72, 0.08, 0.184, 0.335, 0.32);
        ball(g, 0xb59af5, 1.27 * s, -0.72, 0.099, 0.14, 0.282, 0.26);
      }
    }
  }
  // Curved shell with open eye sockets. The pet's eyes stay behind the rim.
  function hockeyMask(face) {
    const shell = new T.Shape();
    shell.moveTo(0, 0.465);
    shell.bezierCurveTo(0.54, 0.465, 0.79, 0.255, 0.695, -0.09);
    shell.bezierCurveTo(0.59, -0.46, 0.32, -0.6, 0, -0.6);
    shell.bezierCurveTo(-0.32, -0.6, -0.59, -0.46, -0.695, -0.09);
    shell.bezierCurveTo(-0.79, 0.255, -0.54, 0.465, 0, 0.465);
    for (const s of [-1, 1]) {
      const socket = new T.Path();
      socket.absellipse(s * 0.355, 0.075, 0.216, 0.182, 0, Math.PI * 2);
      shell.holes.push(socket);
      line(face, 0x523339, 0.055, [s * 0.63, 0.08, 0.83],
        [s * 0.84, 0.08, 0.62], [s * 0.99, 0.08, 0.27]);
    }
    const geo = new T.ExtrudeGeometry(shell, {
      depth: 0.035, curveSegments: 8, bevelSegments: 2,
      bevelThickness: 0.019, bevelSize: 0.018,
    });
    const depth = (x, y) => 1.07 - 0.48 * x * x - 0.35 * y * y - 0.16 * Math.min(y, 0);
    const { position: p, normal: n } = geo.attributes;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, p.getZ(i) + depth(x, y));
      const v = new T.Vector3(n.getX(i) + 0.96*x*n.getZ(i),
        n.getY(i) + (0.7*y + (y < 0 ? 0.16 : 0))*n.getZ(i), n.getZ(i)).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
    // The software renderer expects indexed geometry.
    geo.setIndex(Array.from({ length: p.count }, (_, i) => i));
    mesh(face, geo, 0xffedcd, 0, 0, 0, 0.04);
    for (const s of [-1, 1]) {
      ball(face, 0xf58e83, s*0.434, -0.185, depth(0.434,-0.185)+0.055,
        0.088, 0.042, 0.024).rotation.y = s*0.4;
      ball(face, 0x769947, s*0.055, 0.315, 1.103,
        0.078, 0.04, 0.024).rotation.z = s*0.52;
      ball(face, 0xf05952, s*0.033, 0.243, 1.118, 0.063, 0.072, 0.03);
    }
    for (const [y, count] of [[-0.265, 3], [-0.395, 2]]) {
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1)/2)*0.16;
        ball(face, 0x653e38, x, y, depth(x,y)+0.047, 0.043, 0.043, 0.022);
      }
    }
  }

  function build() {
    let { stage: k, color, face: access, head } = opts,
      pot = k <= 2,
      young = k < 2,
      golden = k === 5 && color === 4,
      width = young ? 1 / 1.073 : 1;
    let red = [
      0xedb16b,
      0xf2ce81,
      0xaccd50,
      0xaecf54,
      0xff8240,
      [0xf65647, 0xff9274, 0xb892eb, 0xd65d26, 0xff940c, 0x65d7ad, 0x7179db, 0xea457c, 0xffda93][color],
    ][k];
    const root = group(scene),
      body = group(root),
      face = group(body),
      top = group(body);
    sleepFace = face;
    const scale = [0.555, 0.605, 0.65, 0.77, 0.888, 1][k];
    root.scale.setScalar(scale);
    root.position.y = -1.19 * (1 - scale) + (pot ? 0.678 * scale : 0);
    const fruit = ball(
      body,
      red,
      0,
      -0.166,
      0,
      1.073 * width,
      1,
      1,
      golden ? 0.112 : 0.041,
    );
    fruit.userData.golden = golden;
    fruit.geometry.dispose();
    let geo = (fruit.geometry = new T.SphereGeometry(1, 64, 46)),
      p = geo.attributes.position,
      colors = [];
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        r = Math.hypot(x, z),
        f = young
          ? 1
          : 1 - 0.057 * y + 0.013 * Math.cos(6 * Math.atan2(z, x)) * r * r;
      p.setXYZ(
        i,
        x * f,
        y -
          (young ? 0 : y > 0 ? 0.144 * Math.exp(-7 * r * r) : 0) +
          (pot ? 0 : -0.064 * Math.pow(Math.max(0, -y), 3)),
        z * f,
      );
      let v = 1 - (y > 0 ? 0.18 * Math.exp(-4 * r * r) : 0.095 * y * y);
      let c = new T.Color(red);
      if (young) {
        let pale =
          0.1 +
          0.48 *
            Math.exp(-((x + 0.32) ** 2 / 0.018 + (y - 0.584) ** 2 / 0.065)) *
            Math.max(0, z);
        c.lerp(new T.Color(0xffe5a9), pale);
      }
      if (golden) {
        let t = Math.max(0, Math.min(1, (y + 0.84) / 1.48));
        t = t * t * (3 - 2 * t);
        c.set(0xff6006)
          .lerp(new T.Color(0xffac06), Math.min(1, t * 1.56))
          .lerp(new T.Color(0xffcb15), Math.max(0, t * 2 - 1));
      }
      if (k === 4)
        c.lerp(
          new T.Color(0xa6ca46),
          Math.max(0, Math.min(1, (y - 0.09) * 1.55)),
        );
      colors.push(c.r * v, c.g * v, c.b * v);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    top.position.y = 0.643;
    if (pot) {
      mesh(
        root,
        new T.LatheGeometry(
          [
            [0, -0.55],
            [0.71, -0.55],
            [0.78, -0.541],
            [0.82, -0.515],
            [0.845, -0.46],
            [0.872, -0.34],
            [0.96, 0.04],
            [1.047, 0.39],
            [1.09, 0.51],
            [1.09, 0.55],
            [0.96, 0.55],
            [0.96, 0.468],
            [0.79, -0.36],
            [0, -0.36],
          ].map(([x, y]) => new T.Vector2(x, y)),
          64,
        ).rotateY(Math.PI),
        0xeb885c,
        0,
        -1.36,
        0,
      );
      mesh(
        root,
        new T.TorusGeometry(1.071, 0.137, 20, 64),
        0xffaa78,
        0,
        -0.78,
        0,
      ).rotation.x = 1.57;
      mesh(
        root,
        new T.LatheGeometry(
          [
            [1, -0.083],
            [1.14, -0.083],
            [1.18, -0.073],
            [1.202, -0.042],
            [1.208, 0.014],
            [1.195, 0.073],
            [1.141, 0.09],
            [1, 0.09],
          ].map(([x, y]) => new T.Vector2(x, y)),
          64,
        ).rotateY(Math.PI),
        0xffaa78,
        0,
        -0.85,
        0,
      );
    }
    const bud = group(top);
    if (young) {
      // Small clumps of soil at the back and along the inside of the terracotta rim.
      mesh(
        root,
        new T.CylinderGeometry(0.95, 0.95, 0.105, 48),
        0x98603a,
        0,
        -0.709,
        0,
      );
      for (let i = 0; i < 18; i++) {
        let a = (i * 2 * Math.PI) / 18;
        ball(
          root,
          [0xb57848, 0x945c36, 0xc88852][i % 3],
          Math.cos(a) * 0.838,
          -0.66,
          Math.sin(a) * 0.838,
          0.153,
          0.091 + 0.025 * Math.cos(3 * a),
          0.155,
        );
      }
      if (k === 1) {
        const covered = [2, 5, 7, 9].includes(head);
        const height = covered ? 0.247 : head === 4 ? 0.83 : 0.706;
        const z = covered ? -0.19 : 0.096;
        line(
          bud,
          0x79ae38,
          0.058,
          [0, 0.145, 0],
          [0.017, height * 0.76, z * 0.73],
          [0, height, z],
        );
        for (const side of [-1, 1]) {
          const leaf = ball(
            bud,
            side === 1 ? 0x99cd43 : 0xb1d94e,
            side * (covered ? 0.179 : 0.353),
            height + (covered ? 0 : 0.105),
            z,
            covered ? 0.212 : 0.405,
            covered ? 0.066 : 0.14,
            covered ? 0.105 : 0.237,
          );
          leaf.rotation.z = side * (covered ? 0.08 : 0.38);
          const lp = leaf.geometry.attributes.position;
          for (let i = 0; i < lp.count; i++)
            lp.setY(i, lp.getY(i) + 0.41 * (1 - lp.getX(i) ** 2));
          leaf.geometry.computeVertexNormals();
        }
      }
    } else {
      for (let j = 0; j < 5; j++) {
        let g = group(top);
        g.rotation.y = [0, 1.07, 2.52, 3.77, 5.21][j] - 0.123;
        let leaf = ball(
          g,
          [0xb7cf50, 0x9bb643, 0xadbf42][j % 3],
          0,
          0.034,
          0.431,
          0.25,
          0.146,
          0.552,
        );
        let a = leaf.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) {
          let z = a.getZ(i);
          a.setX(i, a.getX(i) * (1 - 0.1 * z));
          a.setY(i, a.getY(i) + 0.4 * (1 - z * z) - 1.49 * z);
        }
        leaf.geometry.computeVertexNormals();
      }
      // The same stem stays attached to the calyx. Under closed hats it folds into the cavity.
      const paths = {
        2: [
          [0.02, 0.22, -0.024],
          [-0.057, 0.342, -0.083],
          [-0.18, 0.359, -0.145],
        ],
        5: [
          [0.02, 0.212, -0.045],
          [-0.052, 0.302, -0.12],
          [-0.183, 0.31, -0.175],
        ],
        4: [
          [0.027, 0.32, 0],
          [0.006, 0.519, 0.022],
          [-0.125, 0.68, 0.046],
        ],
        6: [
          [0.026, 0.304, 0.024],
          [-0.008, 0.483, 0.061],
          [-0.118, 0.615, 0.084],
        ],
      };
      const path = paths[[7, 9].includes(head) ? 2 : head] || [
        [0.026, 0.299, 0],
        [-0.082, 0.49, 0],
      ];
      line(top, 0x88aa38, 0.083, [0, 0.053, 0], ...path);
      ball(top, 0x88aa38, ...path.at(-1), 0.083, 0.083, 0.083);
    }
    const fitted = head === 6 && k === 5 && !standardFit;
    const cap = group(young || fitted ? body : top);
    // All sizes use the same local attachment points.
    if (head === 1) {
      cap.position.set(-0.032, -0.058, 0.49);
      cap.rotation.x = -0.015;
    }
    if (head === 3) {
      cap.position.set(0.015, -0.061, 0.423);
      cap.rotation.y = 0.055;
    }
    if (head === 2) {
      cap.scale.y = 0.88;
      cap.position.set(0, 0.011, -0.121);
      cap.rotation.x = -0.089;
    }
    if (head === 4) {
      cap.scale.y = 0.9;
      cap.position.y = 0.074;
    }
    if (head === 5) {
      cap.scale.y = 0.9;
      cap.position.set(0, 0.016, -0.133);
      cap.rotation.x = -0.105;
      cap.rotation.z = -0.048;
    }
    if (head === 6) {
      cap.position.set(0, 0.016, -0.128);
      cap.rotation.x = -0.118;
      cap.rotation.z = 0.032;
      cap.scale.x = 0.935;
      if (fitted) {
        cap.position.set(0, 0.628, -0.078);
        cap.rotation.set(-0.085, 0, -0.018);
        cap.scale.set(0.946, 0.958, 1);
      }
    }
    if (young) {
      // Round head with center at -0.166 and radius 1. Seat each rim on the sphere.
      cap.rotation.set(0, 0, 0);
      cap.scale.setScalar(1);
      if (head === 1) {
        cap.position.set(-0.058, 0.31, 0.338);
        cap.scale.setScalar(0.93);
        cap.rotation.z = 0.06;
      }
      if (head === 3) {
        cap.position.set(-0.011, 0.399, 0.24);
        cap.scale.setScalar(0.96);
      }
      if (head === 2) {
        cap.position.set(0, 0.47, -0.042);
        cap.scale.set(0.975, 0.86, 0.975);
        cap.rotation.x = -0.035;
      }
      if (head === 4) {
        cap.position.set(0, 0.622, 0);
        cap.scale.setScalar(0.95);
      }
      if (head === 5) {
        cap.position.set(0, 0.463, -0.028);
        cap.scale.set(1.08, 1, 1.13);
        cap.rotation.x = -0.045;
        cap.rotation.z = -0.055;
      }
      if (head === 6) {
        cap.position.set(0, 0.52, -0.072);
        cap.scale.set(0.926, 0.862, 0.935);
        cap.rotation.x = -0.07;
      }
      face.scale.set(1.025, 1.025, 1);
    }
    if (head <= 6) hat(cap, head, fitted);
    let renderCare;
    const details = addDetails({ body, face, root, head, access, young, ball, line, mesh, group });
    const cheeks = [];
    face.position.y = pot ? 0.009 : 0.031;

    let arms = [],
      eyes = [],
      brows = [];
    for (let s of [-1, 1]) {
      let e = group(face);
      e.position.set(0.355 * s, 0.054, 0.942);
      eyes.push(e);
      wink = e;
      ball(e, dark, 0, 0, 0, 0.09, 0.095, 0.079, 0.19);
      ball(e, 0xfff8ea, -0.021, 0.033, 0.075, 0.021, 0.022, 0.012);
      ball(e, 0xffdaba, 0.028, -0.021, 0.076, 0.009, 0.009, 0.008);
      let brow = ball(face, dark, s * 0.349, 0.224, 0.923, 0.116, 0.023, 0.027);
      if (access === 4) brow.position.set(s * 0.349, 0.201, 1.089);
      brows.push(brow);
      const cheek = ball(
        face,
        0xffb6ab,
        s * 0.558,
        -0.135,
        0.855,
        0.147,
        0.099,
        0.037,
      );
      cheek.rotation.y = 0.47 * s;
      cheeks.push(cheek);
      {
        let a = group(body);
        arms.push(a);
        const hand = ball(a, red, 0, -0.144, 0, 0.157, 0.302, 0.17);
        if (!pot) {
          const hp = hand.geometry.attributes.position;
          for (let i = 0; i < hp.count; i++) {
            const y = hp.getY(i);
            hp.setX(i, hp.getX(i) * (1 - 0.127 * y) - s * 0.27 * y * y);
          }
          hand.geometry.computeVertexNormals();
        }
        if (!pot)
          ball(
            root,
            red,
            s * 0.467,
            -1.064,
            0.554,
            0.249,
            0.169,
            0.255,
          ).rotation.z = -0.123 * s;
      }
      if (access === 1 || access === 3) {
        mesh(
          face,
          new T.TorusGeometry(0.222, 0.021, 10, 48),
          dark,
          s * 0.355,
          0.064,
          1.027,
        ).rotation.y = s * (young ? 0.13 : 0.24);
        line(
          face,
          dark,
          0.018,
          [0.58 * s, 0.058, 0.979],
          [0.659 * s, 0.051, 0.898],
          [0.732 * s, 0.044, 0.703],
        );
        if (access === 3)
          ball(
            face,
            0x302540,
            s * 0.355,
            0.082,
            1.021,
            0.23,
            0.23,
            0.043,
            0.089,
          ).rotation.y = s * (young ? 0.13 : 0.24);
      }
      if (access === 2)
        ball(
          face,
          dark,
          s * 0.118,
          -0.056,
          1.053,
          0.153,
          0.062,
          0.06,
        ).rotation.z = -s * 0.28;
    }
    if (access === 1 || access === 3)
      line(
        face,
        dark,
        0.021,
        [-0.135, 0.063, 1.071],
        [0, 0.105, 1.085],
        [0.135, 0.063, 1.071],
      );
    const mouth = group(face);
    const masked = access === 4;
    if (masked) hockeyMask(face);
    const showMouth = access !== 2 && !masked;
    mouth.position.set(0, -0.086, 1.016);
    line(
      mouth,
      dark,
      0.017,
      ...Array.from({ length: 9 }, (_, i) => {
        let u = i / 4 - 1;
        return [0.105 * u, 0.066 * (u * u - 1), 0.01 * (1 - u * u)];
      }),
    );
    for (let s of [-1, 1])
      ball(mouth, dark, 0.105 * s, 0, 0, 0.019, 0.019, 0.019);
    const open = ball(face, dark, 0, -0.113, 1.027, 0.133, 0.102, 0.036);
    const tongue = ball(face, 0xff7c76, 0, -0.159, 1.056, 0.082, 0.044, 0.012);
    const closed = [-1, 1].map((s) =>
      line(
        face,
        dark,
        0.021,
        [s * 0.45, 0.046, 0.942],
        [s * 0.355, 0.092, 0.973],
        [s * 0.26, 0.046, 0.986],
      ),
    );
    // Static contact lighting in model space. Broad occluders under the brim, narrower at each contact.
    function contact(obj, factor) {
      const p = obj.geometry.attributes.position,
        C = obj.geometry.attributes.color,
        c = obj.material.color,
        out = [];
      for (let i = 0; i < p.count; i++) {
        let pt = new T.Vector3()
          .fromBufferAttribute(p, i)
          .multiply(obj.scale)
          .applyQuaternion(obj.quaternion)
          .add(obj.position);
        const q = factor(pt.x, pt.y, pt.z);
        out.push(
          (C ? C.getX(i) : c.r) * q,
          (C ? C.getY(i) : c.g) * q,
          (C ? C.getZ(i) : c.b) * q,
        );
      }
      obj.geometry.setAttribute("color", new T.Float32BufferAttribute(out, 3));
    }
    const bell = (x, y) => Math.exp(-x * x - y * y);
    if (!pot) {
      for (const foot of root.children.filter((o) => o.isMesh)) {
        const p = foot.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i);
          if (y < -0.48) p.setY(i, -0.48 + 0.35 * Math.tanh((y + 0.48) / 0.35));
        }
        foot.geometry.computeVertexNormals();
        contact(
          foot,
          (x, y, z) =>
            (1 - 0.78 * bell((y + 1.2) / 0.069, 0)) *
            (1 - 0.29 * bell((y + 0.941) / 0.1, (z - 0.52) / 0.145)),
        );
      }
    }
    {
      contact(fruit, (x, y, z) => {
        let X = Math.abs(x),
          q = 1;
        if (!pot) {
          q *= 1 - 0.72 * bell((y + 1.215) / 0.108, 0);
          q *= 1 - 0.43 * bell((X - 0.465) / 0.255, (y + 0.955) / 0.089);
        }
        if (z > 0) {
          if ([7,9].includes(head)) {
            const brim = head === 7 ? (young ? 0.545 : 0.689) : (young ? 0.64 : 0.80);
            q *= 1 - 0.43 * bell((y - brim)/0.14, x/0.85);
          }
          if (head === 10) q *= 1 - 0.34 * bell((y - (young ? 0.48 : 0.63))/0.19, (x-0.52)/0.2);
          if (access === 1 || access === 3) {
            let radius = Math.hypot(X - 0.36, y + 0.005);
            q *= 1 - 0.22 * bell((radius - 0.223) / 0.043, 0);
          }
          q *= 1 - 0.215 * bell((X - 0.36) / 0.115, (y - 0.018) / 0.12);
        }
        return q;
      });
      for (let a of arms)
        contact(
          a.children[0],
          (x, y, z) => 0.86 + 0.135 * Math.tanh((z + 0.07) * 7),
        );
    }
    // Two-space skinning keeps foot-contact vertices and their baked light in the same frame.
    {
      const bind = new T.Matrix4(),
        fixedN = new T.Matrix3();
      fruit.updateMatrix();
      const weights = Float32Array.from({ length: p.count }, (_, i) => {
        const t = Math.max(
          0,
          Math.min(1, (-p.getY(i) + 0.195) / (pot ? 0.78 : 1.053)),
        );
        return t * t * (3 - 2 * t);
      });
      fruit.userData.seat = { weights, bind, fixedN, root };
    }
    const armsAO = new Float32Array(p.count);
    geo.setAttribute("dynamicShade", new T.BufferAttribute(armsAO, 1));
    // Transform the seated fruit surface and both hands into the same frame.
    const handAxes = arms.map(() => new T.Vector3());
    const fixedSurface = new T.Vector3(), surface = new T.Vector3();
    function updateArms() {
      body.updateMatrix();
      arms.forEach((arm, index) => {
        handOrigins[index].copy(arm.position).applyMatrix4(body.matrix);
        handAxes[index].set(0, -1, 0).applyQuaternion(arm.quaternion)
          .transformDirection(body.matrix);
      });
      const weights = fruit.userData.seat.weights;
      for (let i = 0; i < p.count; i++) {
        fixedSurface.fromBufferAttribute(p, i).applyMatrix4(fruit.matrix);
        if (fixedSurface.y > 0.86 || fixedSurface.z < -0.53) {
          armsAO[i] = 0;
          continue;
        }
        surface.copy(fixedSurface).applyMatrix4(body.matrix).lerp(fixedSurface, weights[i]);
        const index = surface.x < 0 ? 0 : 1;
        const axis = handAxes[index], arm = arms[index];
        const scale = arm.scale.x;
        surface.sub(handOrigins[index]);
        const along = surface.dot(axis);
        const dist = surface.lengthSq() - along * along + 0.32 * (along - 0.144 * scale) ** 2;
        armsAO[i] = 0.28 * Math.exp(-dist * 29 / (scale * scale));
      }
    }
    const handOrigins = arms.map(() => new T.Vector3());
    const inverseBody = new T.Matrix4();
    const inverseTurn = new T.Quaternion();
    const wristRotation = new T.Quaternion();
    const wristAngles = new T.Euler();
    let volume;
    const grip = new T.Vector3();
    function makeBook() {
      volume = group(root);
      bookMesh = volume;
      const box = (parent, c, x, y, z, w, h, d, r = 0.02) => {
        const shape = new RoundedBoxGeometry(w, h, d, 2, r);
        if (!shape.index)
          shape.setIndex(
            Array.from(
              { length: shape.attributes.position.count },
              (_, i) => i,
            ),
          );
        return mesh(parent, shape, c, x, y, z);
      };
      for (const side of [-1, 1]) {
        const half = group(volume);
        half.rotation.y = side * 0.42;
        half.rotation.z = side * 0.105;
        box(half, 0x246967, side * 0.36, 0, 0, 0.72, 0.59, 0.066, 0.03);
        for (let i = 0; i < 4; i++) {
          box(
            half,
            i % 2 ? 0xfff2d1 : 0xffdfac,
            side * 0.36,
            0.026 - i * 0.002,
            -0.056 - i * 0.037,
            0.664,
            0.565,
            0.036,
            0.007,
          );
        }
        box(half, 0xfffbdf, side * 0.36, 0.019, -0.202, 0.657, 0.552, 0.02);
        for (const y of [-0.237, 0.237])
          box(half, 0xffca74, side * 0.36, y, 0.036, 0.57, 0.012, 0.01);
        if (side === 1) {
          ball(half, 0xffcb68, 0.36, 0, 0.04, 0.124, 0.119, 0.018);
          for (const s of [-1, 1])
            ball(
              half,
              0x98d590,
              0.36 + 0.04 * s,
              0.115,
              0.049,
              0.064,
              0.03,
              0.016,
            ).rotation.z = s * 0.5;
        } else {
          for (const y of [-0.066, 0, 0.066])
            box(
              half,
              0x8bc2a0,
              -0.35,
              y,
              0.036,
              y === -0.066 ? 0.17 : 0.27,
              0.019,
              0.009,
            );
        }
      }
      box(volume, 0x174f54, 0, 0, 0.012, 0.072, 0.596, 0.078, 0.032);
      for (const y of [-0.209, 0.209])
        box(volume, 0xffbe62, 0, y, 0.054, 0.067, 0.026, 0.01);
      box(volume, 0xe55150, -0.455, -0.29, -0.224, 0.073, 0.168, 0.024);
    }
    const poseModel = (
      t,
      cheer,
      patting,
      sad,
      sleep,
      blink,
      curiosity = -1,
      yawn = 0,
      read = 0,
      bookTime = 0,
      fx = null,
    ) => {
      // Pause at each sight line. The eyes lead the head.
      function gaze(ms) {
        const keys = [
          [0, 0, 0],
          [480, -0.36, 0.02],
          [1110, -0.36, 0.02],
          [1880, 0.38, 0.04],
          [2480, 0.38, 0.04],
          [3240, 0.14, 0.32],
          [3980, -0.09, 0.34],
          [4710, 0, 0],
        ];
        if (ms < 0 || ms >= 4710) return [0, 0];
        const i = keys.findIndex((k) => k[0] > ms),
          a = keys[i - 1],
          b = keys[i];
        let u = (ms - a[0]) / (b[0] - a[0]);
        u = u * u * (3 - 2 * u);
        return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      }
      let [yaw, up] = gaze(curiosity),
        [eyeX, eyeY] = gaze(curiosity < 0 ? -1 : curiosity + 120);
      const scan = (bookTime % 4.6) / 4.6;
      const phase = Math.min(1, scan < 0.82 ? scan / 0.78 : (1 - scan) / 0.18);
      const sweep = phase * phase * (3 - 2 * phase);
      const curious =
        (curiosity >= 0 && curiosity < 4710) || read > 0 || yawn > 0;
      if (read) {
        eyeX = read * (sweep - 0.5) * 0.52;
        eyeY = -read * (0.26 + 0.032 * Math.sin(bookTime * 0.54));
        yaw = eyeX * 0.085;
        up = -0.118 * read;
        if (!volume) makeBook();
        // Lock the book to the pot, independently of the fruit's breathing and gaze.
        const pop = reduced()
          ? 0
          : 0.045 * Math.exp(-(((bookTime - 0.245) / 0.083) ** 2));
        volume.position.set(
          0,
          (pot ? -0.568 : -0.563) + 0.004 * Math.sin(t * 1.4),
          pot ? 1.825 : 1.52,
        );
        volume.rotation.x = 0.35;
        volume.rotation.z = 0.006 * Math.sin(t * 1.2);
        volume.scale.setScalar(read * (1 + pop) * (pot ? 0.93 : 1));
      }
      if (volume) volume.visible = read > 0;
      if (yawn) up = 0.167 * yawn;
      if (fx) {
        eyeX = fx.eyeX;
        eyeY = fx.eyeY;
        yaw = eyeX * 0.4;
      }
      const power = name => motion === name ? weight : 0;
      const shy = power("shy"), tired = power("hungry"), bored = power("bored");
      const stretch = power("stretch"), zen = power("zen"), magic = power("magic");
      const surprise = power("surprise"), smile = power("happy"), stars = power("stars");
      const sneeze = power("sneeze"), snap = sneeze * Math.exp(-(((seconds-1.39)/0.19)**2));
      const calm = still || reduced(), clock = calm ? 0 : t;
      const sway = power("dance") * Math.sin(clock * 4.6);
      const tremble = power("cold") * Math.sin(clock * 32);
      const droop = tired + bored;
      const follow = !calm && !curious && !sleep && !cheer && !patting && !fx && !motion && state==="idle"
        ? Math.max(0,Math.min(1,(pointerUntil-now())/550)) : 0;
      eyeX += look*follow*0.69 - shy*0.39 + stars*0.36*Math.sin(clock*2) + bored*0.26;
      eyeY += pointerY*follow*0.56 + stars*0.47 - shy*0.25 - magic*0.41 - tired*0.2;
      const pitch = droop*0.116 + shy*0.085 + snap*0.38 - sneeze*0.107 - stars*0.24 - stretch*0.11;
      let swing = Math.sin(t * 4.8),
        stroke = Math.sin(t * 7),
        breath = Math.sin(t * (sleep ? 1.5 : 2.55));
      body.scale.y =
        1 +
        breath * 0.01 +
        0.022 * yawn -
        sleep * 0.045;
      body.scale.y += stretch*0.049 - droop*0.043 - snap*0.078 + zen*0.021*Math.sin(clock*1.9);
      body.scale.y -= fx?.squash || 0;
      if (young) face.scale.y = face.scale.x / body.scale.y;
      body.position.y = (body.scale.y - 1) * 0.85;
      body.rotation.y +=
        ((curious || fx ? yaw : look * 0.44 * (patting || follow)) - shy*0.205 + stars*0.18*Math.sin(clock*2) +
          0.025 * Math.sin(t) -
          body.rotation.y) *
        0.15;
      body.rotation.x +=
        ((curious
          ? -up
          : sleep
            ? 0.17
            : sad
              ? 0.091
              : state === "focus"
                ? 0.057
                : 0) -
          body.rotation.x + pitch) *
        0.15;
      body.rotation.z =
        sway*0.16 + tremble*0.028 + shy*0.088 - bored*0.136 + snap*0.09 +
        -yaw * 0.16 +
        up * 0.14 +
        cheer * 0.153 * swing +
        patting * (look * -0.36 + 0.09 * stroke) +
        (0.018 - 0.013 * read) * Math.sin(t) +
        (state === "shortBreak" ? 0.061 * Math.sin(t * 2.6) : 0);
      body.position.x = -body.rotation.z * 0.61;
      body.rotation.z += fx?.lean || 0;
      top.rotation.z =
        -0.043 * Math.sin(3 * t) -
        0.075 * patting * stroke -
        0.064 * cheer * swing;
      top.rotation.z += sway*0.069 + snap*0.09;
      top.position.y = 0.643 - 0.012 * sad + 0.017 * patting;
      bud.rotation.z = 0.054 * Math.sin(t * 2.6) + 0.1 * cheer * Math.sin(t*4.8-0.85)
        + 0.13*sway - 0.2*snap + 0.055*tremble;
      if (read) {
        body.updateMatrix();
        volume.updateMatrix();
      }
      eyes.forEach((e, i) => {
        let s = i ? 1 : -1;
        e.position.x = 0.355 * s + eyeX * (masked ? 0.065 : 0.123);
        e.position.y = 0.054 + eyeY * (masked ? 0.057 : 0.143);
        e.position.z = 0.942 - s * eyeX * 0.044 - eyeY * 0.01;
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
          a.position.set(
            s * (pot ? (0.635 + 0.36 * cheer) * width : 0.955 + cheer * 0.06),
            pot ? -0.569 + 0.68 * cheer : -0.319 + cheer * 0.45,
            pot ? (young ? 1.048 : 0.95) - 0.47 * cheer : 0.42 + cheer * 0.045,
          );
          a.rotation.z =
            s *
            ((pot ? 0.04 : -0.045) +
              cheer * (2.33 + 0.155 * swing * s) -
              sad * 0.065 -
              patting * 0.16);
          a.rotation.x = pot ? -1.12 + cheer : -0.12;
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
      const rest = pot ? droop : bored;
      if (rest && !pot) {
        body.updateMatrix();
        inverseBody.copy(body.matrix).invert();
        inverseTurn.copy(body.quaternion).invert();
      }
      eyes.forEach((eye,i)=>{
        const sign = i ? 1 : -1;
        cheeks[i].scale.set(0.147 + shy*0.039,0.099 + shy*0.035,0.037);
        cheeks[i].material.color.setHex(0xffb6ab).lerp(new T.Color(0xff4871),shy);
        eye.scale.y *= 1 + 0.34*surprise - 0.61*droop - 0.28*shy;
        if (eye.scale.y < 0.5) eye.children[1].visible=false;
        if (zen+stretch+snap+smile+(fx?.happy || 0)>0.45 || (sneeze && seconds>1.18 && seconds<1.79)) {
          eye.visible=false;
          closed[i].visible=true;
          closed[i].scale.y=smile || stretch || fx?.happy ? 1 : -1;
          closed[i].position.y=smile || stretch || fx?.happy ? 0 : 0.126;
        }
        const arm = arms[i];
        arm.rotation.z += sign*(2.29*stretch + 0.53*Math.abs(sway));
        arm.children[0].userData.bakedWeight = 1 - rest * 0.69;
        if (rest && !pot) {
          grip.set(sign * 0.746, -0.507, 0.678);
          arm.position.lerp(grip.applyMatrix4(inverseBody), rest);
          arm.rotation.set(-0.19, 0, -sign * 0.245);
          arm.quaternion.premultiply(inverseTurn);
        }
        const gather = magic+power("cold");
        if(gather) {
          arm.position.lerp(grip.set(
            sign * (magic ? 0.46 : 0.62), -0.46, pot ? 1.24 : 1.11,
          ),gather);
          arm.rotation.x += (-0.54-arm.rotation.x)*gather;
          arm.rotation.z += (-sign*0.86-arm.rotation.z)*gather;
        }
      });
      if (fx) {
        renderCare ??= careProps({root,ball,line,group,mesh,cam});
        if (fx.left !== undefined) {
          arms.forEach((arm,i) => {
            const sign = i ? 1 : -1;
            grip.set(sign*(0.31 + 0.125*fx.left), -0.286 - 0.109*fx.left + fx.biteLift, 1.28);
            grip.sub(body.position).applyQuaternion(body.quaternion.clone().invert()).divide(body.scale);
            arm.position.lerp(grip,fx.grip);
            arm.rotation.x += (-0.76-arm.rotation.x)*fx.grip;
            arm.rotation.z += (-sign*1.13-arm.rotation.z)*fx.grip;
          });
        }
      }
      // Like the lower fruit, the resting wrists stay in the pot's frame.
      // Release them progressively for gestures that need the hands.
      if (pot) {
        const seated = 1 - Math.min(1, Math.max(read, cheer, stretch, magic, power("cold")));
        body.updateMatrix();
        inverseBody.copy(body.matrix).invert();
        inverseTurn.copy(body.quaternion).invert();
        arms.forEach((arm, i) => {
          const side = i ? 1 : -1;
          grip.set(side * ((young ? 0.54 : 0.59) - 0.046 * droop),
            -0.506 + 0.023 * droop, 0.91);
          arm.position.lerp(grip.applyMatrix4(inverseBody), seated);
          wristAngles.set(-1.16 + 0.09 * droop, 0, -side * 0.11);
          wristRotation.setFromEuler(wristAngles).premultiply(inverseTurn);
          arm.quaternion.slerp(wristRotation, seated);
          arm.scale.y *= 1 + 0.14 * seated;
          arm.children[0].userData.bakedWeight = 0.38 * seated;
        });
      }
      renderCare?.(fx ? gesture : "",fx,seconds,calm);
      details(joy ? 3-(joy-now())/1000 : -1, shy, magic, clock, calm);
      updateArms();
      mouth.visible = showMouth && !cheer && !sleep && yawn < 0.1;
      mouth.scale.y = sad ? -1 : 1;
      open.visible = showMouth && !!(cheer || sleep || yawn >= 0.1);
      open.scale.x = yawn ? 0.05 + 0.073 * yawn : sleep ? 0.047 : 0.133;
      open.scale.y = yawn ? 0.157 * yawn : sleep ? 0.062 : 0.102;
      tongue.visible = showMouth && (!!cheer || yawn > 0.74);
      tongue.position.y = yawn ? -0.192 : -0.159;
      if (surprise+snap>0.15) {
        mouth.visible=false;
        open.visible=showMouth;
        open.scale.x = 0.068;
        open.scale.y = 0.098;
      }
      if (droop) mouth.scale.y = -0.49;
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
    {
      poseModel(0, 0, 0, 0, 0, 1);
      scene.updateMatrixWorld();
      const parts = [];
      function collect(obj) {
        obj.traverse((o) => {
          if (o.isMesh) parts.push(o);
        });
      }
      collect(fruit);
      collect(top);
      if (young || fitted) collect(cap);
      for (const a of arms) {
        a.children[0].userData.moving = true;
        collect(a);
      }
      for (const o of root.children) if (o.isMesh) collect(o);
      const lightIndex = fitted ? 28 : (head > 6 ? 0 : head) + (pot ? 7 * (3 - k) : 0);
      if (bakeLight) bakeLight(parts);
      else if (bakedLight[lightIndex]) {
        const bytes = atob(bakedLight[lightIndex]);
        let pos = 0;
        for (const obj of parts) {
          const geo = obj.geometry,
            values = new Float32Array(geo.attributes.position.count);
          for (let i = 0; i < values.length; i++)
            values[i] = bytes.charCodeAt(pos++) / 255;
          geo.setAttribute("occlusion", new T.BufferAttribute(values, 1));
        }
      }
    }
    return poseModel;
  }
  const W = size,
    H = Math.round(size / 1.24);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d"),
    img = ctx.createImageData(W, H),
    buf = img.data,
    Z = new Float32Array(W * H);
  // Optical density from soft elliptical projections. Cache for the lifetime of the appearance.
  const shade = new Uint8ClampedArray(W * H * 4);
  function ground() {
    const k = opts.stage,
      w = [0.555, 0.605, 0.65, 0.77, 0.888, 1][k];
    const h = k <= 2 ? 0.893 : 0.891;
    shade.fill(0);
    for (let j = Math.round(H * 0.64); j < H; j++) {
      let y = (j / H - h) * 3.14;
      for (let i = 0; i < W; i++) {
        const x = ((i / W - 0.5) * 3.9) / w;
        const sq = (t) => t * t;
        let d =
          0.18 * Math.exp(-sq((x - 0.118) / 0.926) - sq((y + 0.041) / 0.126)) +
          1.49 * Math.exp(-sq(x / 0.632) - sq((y + 0.036) / 0.066));
        if (k >= 3) {
          d +=
            2.05 *
              Math.exp(
                -sq((Math.abs(x) - 0.467) / 0.245) - sq((y - 0.012) / 0.031),
              ) +
            0.54 * Math.exp(-sq((Math.abs(x) - 0.485) / 0.303) - sq(y / 0.064));
        } else {
          d += 0.77 * Math.exp(-sq(x / 0.92) - sq(y / 0.06));
          d += 1.32 * Math.exp(-((x / 0.68) ** 6) - sq((y - 0.012) / 0.029));
        }
        let idx = (j * W + i) * 4;
        shade[idx] = 43;
        shade[idx + 1] = 22;
        shade[idx + 2] = 8;
        shade[idx + 3] = 255 * (1 - Math.exp(-d));
      }
    }
  }
  let prev = -100;
  const normal = new T.Matrix3(),
    v = new T.Vector3(),
    stillPoint = new T.Vector3(),
    n = new T.Vector3(),
    a = new Float32Array(30000);
  cam.updateMatrixWorld();
  const renderer = {
    render(toy) {
      scene.updateMatrixWorld();
      Z.fill(-100);
      buf.set(shade);
      ballShadow(buf, W, H, toy);
      scene.traverseVisible((o) => {
        if (!o.isMesh) return;
        let {
            position: P,
            normal: N,
            color: C,
            occlusion: AO,
            dynamicShade: AD,
          } = o.geometry.attributes,
          I = o.geometry.index.array,
          c = o.material.color;
        normal.getNormalMatrix(o.matrixWorld);
        const seat = o.userData.seat;
        const bakedWeight = o.userData.bakedWeight ?? 1;
        if (seat) {
          seat.bind.multiplyMatrices(seat.root.matrixWorld, o.matrix);
          seat.fixedN.getNormalMatrix(seat.bind);
        }
        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i)
            .applyMatrix4(o.matrixWorld)
            .applyMatrix4(cam.matrixWorldInverse);
          n.fromBufferAttribute(N, i).applyNormalMatrix(normal);
          if (seat && seat.weights[i] > 0) {
            const w = seat.weights[i];
            v.lerp(
              stillPoint
                .fromBufferAttribute(P, i)
                .applyMatrix4(seat.bind)
                .applyMatrix4(cam.matrixWorldInverse),
              w,
            );
            n.lerp(
              stillPoint
                .fromBufferAttribute(N, i)
                .applyNormalMatrix(seat.fixedN),
              w,
            ).normalize();
          }
          let k = i * 6,
            oc = (AO ? AO.getX(i) * bakedWeight : 0) + (AD ? AD.getX(i) : 0),
            vis = 0.165 + 0.835 * Math.pow(Math.max(0, 1 - oc), 1.44),
            key = Math.max(0, 0.44 - 0.32 * n.x + 0.5 * n.y + 0.33 * n.z),
            sky = 0.49 + 0.46 * n.y,
            rim = Math.pow(
              Math.max(0, 0.45 * n.x + 0.74 * n.y - 0.49 * n.z),
              3,
            ),
            bounce = Math.max(0, -n.y) * Math.max(0, n.z),
            d = (0.328 + 0.53 * key + 0.166 * sky + 0.53 * rim) * vis,
            h =
              (o.userData.golden
                ? 0.51 *
                  Math.pow(
                    Math.max(0, -0.437 * n.x + 0.512 * n.y + 0.739 * n.z),
                    92,
                  ) *
                  vis
                : 0) +
              o.material.specular.r *
                vis *
                (0.72 *
                  Math.pow(
                    Math.max(0, -0.29 * n.x + 0.46 * n.y + 0.83 * n.z),
                    8,
                  ) +
                  0.37 * rim);
          a[k] = W / 2 + (v.x * W) / 3.9;
          a[k + 1] = H / 2 - (v.y * H) / 3.14;
          a[k + 2] = v.z;
          a[k + 3] =
            255 *
            Math.sqrt(
              Math.min(
                1,
                (C ? C.getX(i) : c.r) * (d + 0.074 * bounce + 0.1 * oc) + h,
              ),
            );
          a[k + 4] =
            255 *
            Math.sqrt(
              Math.min(
                1,
                (C ? C.getY(i) : c.g) *
                  (d * (0.94 + 0.09 * n.y) + 0.023 * bounce) +
                  h * 0.93,
              ),
            );
          a[k + 5] =
            255 *
            Math.sqrt(
              Math.min(
                1,
                (C ? C.getZ(i) : c.b) *
                  (d * (0.88 + 0.16 * n.y) + 0.025 * sky) +
                  h * 0.81,
              ),
            );
        }
        for (let i = 0; i < I.length; i += 3) {
          let u = I[i] * 6,
            b = I[i + 1] * 6,
            e = I[i + 2] * 6,
            x = a[u],
            y = a[u + 1],
            dx = a[b] - x,
            dy = a[b + 1] - y,
            ex = a[e] - x,
            ey = a[e + 1] - y,
            D = dx * ey - ex * dy;
          if (D >= 0) continue;
          let X = Math.ceil(Math.min(x, a[b], a[e])),
            Y = Math.ceil(Math.min(y, a[b + 1], a[e + 1])),
            R = Math.max(x, a[b], a[e]),
            B = Math.max(y, a[b + 1], a[e + 1]);
          for (let j = Y; j <= B; j++)
            for (let k = X; k <= R; k++) {
              let m = ((k - x) * ey - (j - y) * ex) / D,
                l = ((j - y) * dx - (k - x) * dy) / D,
                f = 1 - m - l;
              if (m < 0 || l < 0 || f < 0) continue;
              if (k < 0 || k >= W || j < 0 || j >= H) continue;
              let idx = j * W + k,
                z = f * a[u + 2] + m * a[b + 2] + l * a[e + 2];
              if (z <= Z[idx]) continue;
              Z[idx] = z;
              for (let t = 3; t < 6; t++)
                buf[idx * 4 + t - 3] =
                  f * a[u + t] + m * a[b + t] + l * a[e + t];
              buf[idx * 4 + 3] = 255;
            }
        }
      });
      // Pares de amostras opostas para estimar a oclusão na imagem de profundidade.
      for (let i = 0; i < Z.length; i++) {
        let z = Z[i];
        if (z === -100) continue;
        let occ = 0;
        for (let j = 0; j < 8; j++) {
          let delta = offsets[(noise[i] & 7) * 8 + j],
            lo = Z[i - delta] - z,
            hi = Z[i + delta] - z;
          if (lo + hi > 0.009)
            occ +=
              Math.min(1, (lo + hi) * 9) *
              Math.max(0, 1 - Math.max(lo, hi) * 1.25);
        }
        let q = 1 - 0.022 * occ,
          grain = (noise[i] - 128) * 0.027;
        for (let j = 0; j < 3; j++) buf[i * 4 + j] = buf[i * 4 + j] * q + grain;
      }
      ctx.putImageData(img, 0, 0);
    },
  };
  const noise = Uint8Array.from({ length: W * H }, () => Math.random() * 256);
  const offsets = Array.from({ length: 64 }, (_, i) => {
    let r = (0.009 + 0.023 * (i % 4)) * W,
      t = i * 2.399;
    return Math.round(r * Math.sin(t)) * W + Math.round(r * Math.cos(t));
  });
  let pose,
    next = 2,
    tilt = 0,
    pressure = 0;
  let exitPlayed=true,hadBook=false, puffOut=-Infinity;
  const bookCenter = new T.Vector3();
  function paint() {
    let t = still ? 0 : now() / 1000,
      cheer = now() < joy,
      patting = now() < love;
    const elapsed = now() - last;
    let auto;
    if (elapsed >= 0 && !still && !reduced() && !cheer && !patting && opts.expression !== 4) {
      if (!routine) routine = plan();
      auto = routine.find(
        (a) => elapsed >= a.start && elapsed < a.start + a.duration,
      );
      if (["focus","shortBreak","hungry","bored"].includes(state) && elapsed > 75000) {
        last = now();
        routine = null;
      }
    }
    const age = (now() - actionStart) / 1000;
    if (age >= (durations[gesture] ?? 3250) / 1000) gesture = "";
    const fx =
      gesture === "eat" || gesture === "play"
        ? carePose(gesture, age, opts.stage < 3, reduced()) : null;
    const directLook = now() - curiousAt < 4710;
    if (gesture || directLook) auto = null;
    if (auto && auto.contextual && !auto.sampled) {
      const music = document.querySelector("audio[data-pomyo-music]");
      if (music && !music.paused) auto.kind = "dance";
      auto.sampled = true;
    }
    const ageAuto = auto ? (elapsed - auto.start) / 1000 : 0;
    const curiosity = directLook
      ? now() - curiousAt
      : auto?.kind === "look"
        ? ageAuto * 1000
        : -1;
    const ease = (x) => {
      const u = Math.max(0, Math.min(x, 1));
      return u * u * (3 - 2 * u);
    };
    const bookTime = gesture === "read" ? age : ageAuto;
    const length = gesture === "read" ? 12 : (auto?.duration || 0) / 1000;
    const read =
      gesture === "read" || auto?.kind === "read"
        ? ease(bookTime / 0.205) * ease((length - bookTime) / 0.28)
        : 0;
    const yTime =
      gesture === "yawn" ? age : auto?.kind === "yawn" ? ageAuto : 0;
    const yawn = ease(yTime / 1.15) * ease((3.25 - yTime) / 1.18);
    activeMotion = !!auto;
    let sleep =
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
    const missing = lonely && !auto && !gesture && !directLook && !sleep && !cheer && !patting &&
      elapsed > 0 && state !== "sad" && !reduced();
    const phase = elapsed % 24000;
    const wistful = missing && phase < 6500;
    const slouch = missing && !wistful ? (phase < 15000 ? "bored" : "hungry") : "";
    let sad =
      !fx &&
      !read &&
      !yawn &&
      curiosity < 0 &&
      !sleep &&
      !cheer &&
      !patting &&
      (wistful || state === "sad" || (opts.expression === 4 && !gesture && state === "idle"));
    if (t > next + 0.185) next = t + 2 + Math.random() * 3;
    let blink =
      1 -
      0.95 *
        Math.max(
          0,
          Math.sin(Math.PI * Math.min(1, Math.max(0, (t - next) / 0.185))),
        );
    tilt += (Number(cheer) - tilt) * (cheer ? 0.32 : 0.24);
    pressure += (Number(patting) - pressure) * (patting ? 0.34 : 0.25);
    if (tilt < 0.04) tilt = 0;
    if (pressure < 0.04) pressure = 0;
    const selected = {5:"happy",6:"surprise",7:"shy",8:"zen"}[opts.expression];
    const persistent = state === "hungry" || state === "bored" ? state : selected;
    const busy = sleep || cheer || patting || fx || read || yawn || curiosity>=0 || sad;
    motion = busy ? "" : gesture || auto?.kind || slouch || persistent || "";
    seconds = gesture ? age : ageAuto;
    weight = gesture || auto ? ease(seconds/0.43)*ease((3.25-seconds)/0.48) : 1;
    if (slouch) {
      const start = phase < 15000 ? 6500 : 15000;
      const end = phase < 15000 ? 15000 : 24000;
      weight *= ease((phase - start) / 550) * ease((end - phase) / 550);
    }
    pose(
      t,
      tilt,
      pressure,
      +sad,
      +sleep,
      opts.expression === 2 && curiosity < 0 ? 0.36 : blink,
      curiosity,
      yawn,
      read,
      bookTime,
      fx,
    );

    if (opts.expression === 1 && !sleep && !cheer && !patting && !motion)
      wink.scale.y = 0.11;
    if (opts.expression === 1 && !sleep && !cheer && !patting && !motion)
      wink.children[1].visible = false;
    // corações ao terminar de comer, sem a luva
    const fed = gesture === "eat" && age > 2.2;
    showPat(patting || fed, patting ? (now() - patStart) / 1000 : age - 2.2, patting ? (love - now()) / 1000 : 3.25 - age, patting);

    renderer.render(fx?.ball);
    if (!still && !reduced()) {
      if (motion==="sneeze" && seconds>=1.31 && seconds<1.92) {
        pin.set(0,-0.12,1.05).applyMatrix4(sleepFace.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
        drawPuff(seconds-1.31,false,pin);
      }
      if(read){
        if(!hadBook){sound.puff();exitPlayed=false;}
        bookCenter.setFromMatrixPosition(bookMesh.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
        puffOut=now()+1000*(length-bookTime-.29);
        if(bookTime<.61)drawPuff(bookTime);
      }else if(hadBook && puffOut>now()) {
        // A tap can close the book early.
        puffOut=now();
      }
      const exitAge=(now()-puffOut)/1000;
      if(exitAge>=0 && exitAge<.61){if(!exitPlayed){sound.puff(true);exitPlayed=true}drawPuff(exitAge,true);}
    }
    hadBook=read>0;
    if (sleep && !still) drawSleep(t);
  }
  let affection,patStart=0;
  function makeAffection(){
    const cloud=group(scene), glove=group(cloud);
    const geometry=new T.BufferGeometry();
    const xyz=new Float32Array(vertices.length);
    for(let i=0;i<xyz.length;i+=3){
      const x=vertices[i]/10000,y=vertices[i+1]/10000,z=vertices[i+2]/10000;
      xyz[i]=-y*.385;
      xyz[i+1]=-x*.34-.15*Math.max(y,0)**2;
      xyz[i+2]=-z*.38;
    }
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    mesh(glove,geometry,0xfffcf7,0,0,0,.05);
    const hearts=Array.from({length:5},(_,j)=>{
      const h=ball(cloud,[0xff436b,0xff798b,0xf82b56][j%3],0,0,0,1,1,1,.21);
      const pos=h.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i), y=pos.getY(i);
        pos.setXYZ(i,x*(.91+.22*y),.75*y+.56*Math.sqrt(Math.abs(x))-.29,pos.getZ(i)*.55);
      }
      h.geometry.computeVertexNormals();
      return h;
    });
    return {cloud,glove,hearts};
  }
  function showPat(on, age, remaining, hand){
    const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    if(!on){if(affection)affection.cloud.visible=false;return}
    affection??=makeAffection();
    const {cloud,glove,hearts}=affection;
    cloud.visible=true;
    glove.visible=hand;
    const k=opts.stage,s=[.555,.605,.65,.77,.888,1][k],base=-1.19*(1-s)+(k<3?.678*s:0);
    const calm=reduced(),phase=calm?0:age*7;
    const fade=calm?1:ease(age/.19)*ease(remaining/.24);
    glove.scale.setScalar((.48+.52*s)*fade);
    const hat=[2,4,5].includes(opts.head);
    glove.position.set((.28+look*.36+.19*Math.sin(phase))*s,base+s*(.995+(hat?.122:0)+.046*Math.cos(phase*2))+.22+.055*(1-fade),1.52);
    glove.rotation.set(-.65+.12*Math.sin(phase),-.16,.22+.11*Math.sin(phase));
    hearts.forEach((h,j)=>{
      const side=j%2?1:-1,u=calm?(j+1)/6:((age-j*.3)%1.5)/1.05;
      h.visible=u>0 && u<1;
      if(!h.visible)return;
      const r=(.166+j%3*.019)*(.66+.34*s)*Math.sin(Math.PI*u)**.65*fade;
      h.scale.setScalar(r);
      const origin=base+s*(hat?1.02:.92);
      h.position.set(side*(.57+.09*(j%3))*u,origin+(1.425-origin)*(1-(1-u)**1.25)+.16,1.16);
      h.rotation.set(.12,.55*Math.sin(6*u+j),side*(-.26+.23*Math.cos(5*u)));
    });
  }
  function clear() {
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    scene.clear(); affection=undefined;
  }
  let wink, bookMesh;
  function drawPuff(age, departing=false, center=bookCenter) {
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
      ctx.translate(0,scale*(12+72*u));
      ctx.scale(0.74,0.74);
    }
    ctx.scale(scale, scale);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        let x = side * ((departing ? 9+106*u*u : 26 + 112 * (1 - (1 - u) ** 2)) + Math.sin(j * 4) * 15);
        let y = (j - 2) * (7 + u * 22) - u * 22;
        if (sneeze) {
          x = side * (6+u*58+Math.sin(j*4)*16);
          y = (j-2)*(4+u*10)+Math.sin(j*2)*7;
        }
        ctx.globalAlpha = fade * 0.95;
        ctx.fillStyle = j % 2 ? "#fff7da" : "#fffef8";
        ctx.beginPath();
        ctx.arc(x, y, ((sneeze ? 21 : departing ? 21 : 15) + 6 * Math.cos(j * 4)) * fade, 0, Math.PI * 2);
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
  let sleepingSince = 0,
    sleepFace;
  const pin = new T.Vector3();
  function drawSleep(t) {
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
    const [sx, sy] = project(opts.head === 6 ? 1.29 : 1.07, 0.41, 0);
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
        Math.max(34, sy - (87 + 50 * size) * u),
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
  let shown,
    revision = 0;
  function backdrop(id) {
    if (shown === id) return;
    const first = shown === undefined,
      token = ++revision;
    shown = id;
    let index = id - 1,
      url = id === 5 ? winterUrl : id === 1 ? gardenUrl : scenesUrl;
    let bg =
      id === 0
        ? "transparent"
        : id === 1 || id === 5
          ? 'url("' + url + '") center / cover no-repeat'
          : 'url("' +
            url +
            '") ' +
            (index % 2 ? 100 : 0) +
            "% " +
            (index > 1 ? 100 : 0) +
            "% / 202% 202% no-repeat";
    if (still) {
      pet.style.background = bg;
      return;
    }
    const container = backdropHost || pet;
    if (backdropHost && id) {
      url =
        "worlds/" +
        id +
        (globalThis.matchMedia?.("(orientation: portrait)")?.matches
          ? "-tall"
          : "-wide") +
        ".webp";
    }
    function swap() {
      if (stop || token !== revision) return;
      const old = [...container.querySelectorAll(".pomi-backdrop")];
      let layer;
      if (id) {
        layer = document.createElement("span");
        layer.setAttribute("aria-hidden", "true");
        layer.className = "pomi-backdrop";
        layer.style.cssText =
          "position:absolute;inset:0;pointer-events:none;animation:none;transform:none;transition:none";
        if (backdropHost) {
          layer.style.setProperty(
            "--tall",
            'url("worlds/' + id + '-tall.webp")',
          );
          layer.style.setProperty(
            "--wide",
            'url("worlds/' + id + '-wide.webp")',
          );
          backdropHost.append(layer);
        } else {
          layer.style.background = bg;
          pet.insertBefore(layer, canvas);
        }
      }
      if (first || reduced() || !pet.animate) {
        old.forEach((el) => el.remove());
        return;
      }
      const fade = (el, a, b) =>
        el.animate([{ opacity: a }, { opacity: b }], {
          duration: 430,
          easing: "ease-in-out",
          fill: "forwards",
        });
      if (layer) {
        const fx = fade(layer, 0, 1);
        fx.onfinish = () => {
          old.forEach((el) => el.remove());
          fx.cancel();
        };
      } else
        old.forEach((el) => {
          const opacity = getComputedStyle(el).opacity;
          el.getAnimations().forEach((a) => a.cancel());
          fade(el, opacity, 0).onfinish = () => el.remove();
        });
    }
    if (id && !first && typeof Image !== "undefined") {
      const img = new Image();
      img.onload = swap;
      img.onerror = () => {
        if (token === revision) shown = undefined;
      };
      img.src = url;
    } else swap();
  }
  function customize(data, { feedback = false } = {}) {
    if (
      feedback &&
      !still &&
      ["face", "head"].some((k) => k in data && opts[k] !== data[k])
    )
      sound.play("dress");
    const rebuild =
      !pose ||
      ["head", "color", "face", "stage"].some(
        (k) => k in data && data[k] !== opts[k],
      );
    if (data.environment !== undefined && opts.environment !== data.environment) routine=null;
    Object.assign(opts, data);
    if (!stageIds.includes(opts.stage)) opts.stage = 0;
    if (rebuild) {
      clear();
      pose = build();
      ground();
    }
    pet.toggleAttribute("data-landscape", !still);
    pet.style.aspectRatio = still ? "1.24" : "1.58";
    canvas.style.width = still ? "100%" : "78.48%";
    canvas.style.left = still ? "0" : "10.76%";
    backdrop(opts.scene);
    paint();
  }
  function animate(ms) {
    if (stop) return;
    frame = requestAnimationFrame(animate);
    if (
      ms - prev <
        (asleep ||
        now()-puffOut<610 || activeMotion ||
        gesture ||
        tilt > 0 || pressure > 0 || now() < love ||
        now() < joy ||
        now() - curiousAt < 4710
          ? 32
          : 65) ||
      document.hidden ||
      host.hidden
    )
      return;
    prev = ms;
    paint();
  }
  function destroy() {
    stop = true;
    clearTimeout(releaseTimer);
    sound.destroy();
    cancelAnimationFrame(frame);
    clear();
    pet.remove();
  }
  if (bakeLight) {
    Object.assign(opts, appearance);
    build();
    return;
  }
  customize(appearance);
  if (!still) frame = requestAnimationFrame(animate);
  return {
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
    setLonely(value) { lonely = value; },
    setMuted: sound.setMuted,
    setState,
    pat,
    wake,
    celebrate,
    destroy,
    customize,
  };
}
