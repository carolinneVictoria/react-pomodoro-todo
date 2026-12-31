import {createCompanion, companionPortrait} from "./companions/index.js";
import { addLashes } from "./lashes.js";
import {createPose} from "./reactions/pose.js";
import {createReactions} from "./reactions/runtime.js";
import {bodyDrop,ankleY,crossing,stroll,paintFloor} from "./stride.js";
import { placement } from "./accessories/placement.js";
import {headItems,faceItems} from "./accessories/catalog.ts";
import { ballShadow } from "./care.js";
import { addDetails } from "./extras.js";
import { effects } from "./effects.js";
import bakedLight from "./light.js";
import * as T from "three";
export const catalog = {
  head: headItems.map(item => item.name),
  face: faceItems.map(item => item.name),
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
    friendOnly = false,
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
  let frame, stop = false;
  const refs = {};
  const opts = { head: 0, face: 0, color: 0, expression: 0, scene: 0, stage: 5 };
  const sound = effects(audioContext, muted || still);
  const reduced = () =>
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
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
    gold = 0xffbb31,
    rose = 0xf45073;
  let companion, adjustHead, adjustFace, support, floorKey;
  function build() {
    if(still && friendOnly){
      companionPortrait(scene,opts.companion,{group,mesh,ball,line});
      return () => {};
    }
    const gear = placement(opts, standardFit);
    let { stage: k, color } = opts,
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
    refs.sleepFace = face;
    const scale = [0.555, 0.605, 0.65, 0.77, 0.888, 1][k];
    const feet = [];
    support = pot ? null : { root, feet };
    floorKey = null;
    root.scale.setScalar(scale);
    root.position.y = -1.19 * (1 - scale) + ((pot ? 0.678 : -bodyDrop) * scale);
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
          (pot ? 0 : 0.065 * Math.pow(Math.max(0, -y), 4)),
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
        const { covered, sproutHeight: height } = gear;
        // A closed hat hides the sprout. Keep its mesh and baked-light indices intact.
        bud.visible = !covered;
        const z = 0.096;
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
            side * 0.353,
            height + 0.105,
            z,
            0.405,
            0.14,
            0.237,
          );
          leaf.rotation.z = side * 0.38;
          const lp = leaf.geometry.attributes.position;
          for (let i = 0; i < lp.count; i++)
            lp.setY(i, lp.getY(i) + 0.41 * (1 - lp.getX(i) ** 2));
          leaf.geometry.computeVertexNormals();
        }
      }
    } else {
      // The calyx is fixed. Adjust each hat in its own builder.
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
          const y = a.getY(i) + 0.4 * (1 - z * z) - 1.49 * z;
          a.setY(i, y);
        }
        leaf.geometry.computeVertexNormals();
      }
      const path = gear.stem;
      line(top, 0x88aa38, 0.083, [0, 0.053, 0], ...path);
      ball(top, 0x88aa38, ...path.at(-1), 0.083, 0.083, 0.083);
    }
    if (young) face.scale.set(1.025, 1.025, 1);
    const {star, effects: details} = addDetails({body, root, ball, mesh, group});
    const motions = [];
    companion = createCompanion(scene, opts.companion, scale, { group, ball, mesh, line, animate: fn => motions.push(fn) });
    const mounted = gear.attach(body, top, face, {
      animate: fn => motions.push(fn),
      ball, line, mesh, group, dark, gold, rose, star,
    });
    ({ adjustHead, adjustFace } = mounted);
    const cheeks = [];
    face.position.y = pot ? 0.009 : 0.031;

    let arms = [],
      eyes = [],
      brows = [];
    for (let s of [-1, 1]) {
      let e = group(face);
      e.position.set(0.355 * s, 0.054, 0.942);
      eyes.push(e);
      refs.wink = e;
      ball(e, dark, 0, 0, 0, 0.09, 0.095, 0.079, 0.19);
      ball(e, 0xfff8ea, -0.021, 0.033, 0.075, 0.021, 0.022, 0.012);
      ball(e, 0xffdaba, 0.028, -0.021, 0.076, 0.009, 0.009, 0.008);
      e.scale.z=.27;
      e.scale.x=1.05;
      e.rotation.order="YXZ";
      const brow = ball(face, dark, s * 0.349, ...gear.brow, 0.116, 0.023, 0.027);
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
      if (!pot) {
        cheek.position.z=.852;
        cheek.rotation.y=.51*s;
      }
      cheek.visible = gear.showCheeks;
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
        if (!pot) {
          const foot = ball(root, red, s*.41, ankleY, .164, .278, .215, .398);
          foot.rotation.y = s*.118;
          feet.push(foot);
        }
      }
    }

    const mouth = group(face);
    const { masked, showMouth } = gear;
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
    if (!pot) {
      mouth.position.z=.977;
      open.position.z=.994;
      open.scale.z=.022;
      tongue.position.z=1.012;
      tongue.scale.z=.009;
      closed.forEach(lid=>lid.position.z=-.039);
    }
    if (k === 5 && opts.lashes) addLashes({eyes,closed,line,dark});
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
        contact(foot, (x,y,z) => 1 - .30 * bell((y-ankleY-.206)/.115, z/.38));
      }
    }
    {
      contact(fruit, (x, y, z) => {
        let X = Math.abs(x),
          q = 1;
        if (z > 0) {
          q = gear.contact(x, y, bell);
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
    function updateArms(read,readingArms) {
      body.updateMatrix();
      arms.forEach((arm, index) => {
        handOrigins[index].copy(arm.position).applyMatrix4(body.matrix);
        if (read) handOrigins[index].lerp(readingArms[index].anchor,read);
        handAxes[index].set(0, -1, 0).applyQuaternion(arm.quaternion)
          .transformDirection(body.matrix);
      });
      const weights = fruit.userData.seat.weights;
      for (let i = 0; i < p.count; i++) {
        fixedSurface.fromBufferAttribute(p, i).applyMatrix4(fruit.matrix);
        if (!pot && fixedSurface.y < -.62) {
          const foot = feet[fixedSurface.x < 0 ? 0 : 1].position;
          const dx=(fixedSurface.x-foot.x)/.282,dy=(fixedSurface.y-foot.y)/.232,dz=(fixedSurface.z-foot.z)/.39;
          armsAO[i]=.42*Math.exp(-1.55*Math.max(0,dx*dx+dy*dy+dz*dz-.72));
        } else armsAO[i]=0;
        if (fixedSurface.y > 0.86 || fixedSurface.z < -0.53) {
          continue;
        }
        surface.copy(fixedSurface).applyMatrix4(body.matrix).lerp(fixedSurface, weights[i]);
        const index = surface.x < 0 ? 0 : 1;
        const axis = handAxes[index], arm = arms[index];
        const scale = arm.scale.x;
        surface.sub(handOrigins[index]);
        const along = surface.dot(axis);
        const dist = surface.lengthSq() - along * along + 0.32 * (along - 0.144 * scale) ** 2;
        armsAO[i] += 0.28 * Math.exp(-dist * 29 / (scale * scale));
      }
    }
    const handOrigins = arms.map(() => new T.Vector3());

    const poseModel = createPose({
      root, body, face, fruit, top, bud, feet, arms, eyes, brows, cheeks, closed,
      mouth, open, tongue, showMouth, masked, young, pot, width, details,
      updateArms, group, mesh, ball, line, cam, opts, refs, still, reduced,
    });
    {
      poseModel();
      scene.updateMatrixWorld();
      const parts = [];
      function collect(obj) {
        obj.traverse((o) => {
          if (o.isMesh) parts.push(o);
        });
      }
      collect(fruit);
      collect(top);
      if (mounted.extraBakeGroup) collect(mounted.extraBakeGroup);
      for (const a of arms) {
        a.children[0].userData.moving = true;
        collect(a);
      }
      for (const o of root.children) if (o.isMesh) collect(o);
      const { lightIndex } = gear;
      if (bakeLight) bakeLight(parts);
      else if (bakedLight[lightIndex]) {
        const bytes = atob(bakedLight[lightIndex]);
        let pos = 0;
        for (const obj of parts) {
          const geo = obj.geometry,
            values = new Float32Array(geo.attributes.position.count);
          for (let i = 0; i < values.length; i++)
            values[i] = bytes.charCodeAt(pos++) / 255;
          // The old bake contains contacts from the forward, seated feet.
          if (!pot && obj === fruit) {
            for(let i=0;i<values.length;i++)
              values[i]*=Math.max(0,Math.min(1,(p.getY(i)+.56)/.25));
          }
          if (feet.includes(obj)) values.fill(0);
          geo.setAttribute("occlusion", new T.BufferAttribute(values, 1));
        }
      }
    }
    if (!motions.length || still) return poseModel;
    return (...args) => {
      const time = reduced() ? 0 : Date.now() / 1000;
      motions.forEach(fn => fn(time));
      return poseModel(...args);
    };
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
        {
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
  // Keep waiting companions behind the walker and outside its edge fade.
  let waitingLayer;
  const renderer = {
    render(toy) {
      companion?.align();
      scene.updateMatrixWorld();
      if (support) {
        const key = [scene.rotation.y, scene.position.x, support.root.scale.x,
          ...support.feet.flatMap(({ position }) => [position.x, position.y, position.z])
        ].join(",");
        if(key!==floorKey) {
          paintFloor(shade,W,H,cam,support.root,support.feet,stillPoint);
          floorKey=key;
        }
      }
      const separate = companion && strideMode === "cross";
      if (separate) {
        if (!waitingLayer) {
          const layer = document.createElement("canvas");
          layer.width = W;
          layer.height = H;
          waitingLayer = layer.getContext("2d");
        }
        buf.fill(0);
        companion.shadow(buf,W,H);
        this.raster(companion.orbit, waitingLayer);
        companion.orbit.visible = false;
      }
      buf.set(shade);
      if (!separate) companion?.shadow(buf,W,H);
      ballShadow(buf, W, H, toy);
      this.raster(scene, ctx);
      if (separate) companion.orbit.visible = true;
    },
    raster(root, target) {
      Z.fill(-100);
      root.traverseVisible((o) => {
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
      target.putImageData(img, 0, 0);
    },
  };
  const noise = Uint8Array.from({ length: W * H }, () => Math.random() * 256);
  const offsets = Array.from({ length: 64 }, (_, i) => {
    let r = (0.009 + 0.023 * (i % 4)) * W,
      t = i * 2.399;
    return Math.round(r * Math.sin(t)) * W + Math.round(r * Math.cos(t));
  });

  let pose;
  let strideStart = 0, strideMode = "", strollSide = 1;
  let edgeMask;
  function fadeEdges(distance) {
    if (distance < 0.16) return;
    if (!edgeMask) {
      edgeMask = ctx.createLinearGradient(0, 0, W, 0);
      for (const [offset, alpha] of [[0,0],[0.08,0.25],[0.19,1],[0.81,1],[0.92,0.25],[1,0]])
        edgeMask.addColorStop(offset, "rgba(0,0,0," + alpha + ")");
    }
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    const u = Math.min(1, Math.max(0, (distance - 0.7) / 1.9));
    ctx.globalAlpha = 1 - u * u * (3 - 2 * u);
    ctx.fillStyle = edgeMask;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  const reactions = createReactions({
    now, pet, scene, cam, opts, ctx, W, H, refs, group, mesh, ball, reduced,
    host, sound, still, onPat, onBusyChange, idleMs, napMs, walking: () => !!strideMode,
  });
  function paint() {
    let reaction;
    if (strideMode) {
      const age=(now()-strideStart)/1000;
      const frame=strideMode==="cross" ? crossing(age,support.root.scale.x,opts.yaw??0)
        : strideMode==="stroll" ? stroll(age,support.root.scale.x,opts.yaw??0,strollSide,!!companion)
        : {yaw:opts.yaw??0,phase:age/.84,walk:Math.min(1,age/.32),travel:0};
      reaction = frame?.reaction;
      if(!frame) {strideMode="";reactions.endWalk();}
      scene.rotation.y=(frame?.yaw ?? opts.yaw ?? 0)*Math.PI/180;
      scene.position.x=frame?.travel ?? 0;
      opts.walk=frame?.walk??0;
      opts.phase=frame?.phase??0;
    }

    reactions.paint(pose, renderer, reaction);
    if (strideMode === "cross") fadeEdges(Math.abs(scene.position.x));
    if (companion && waitingLayer && strideMode === "cross") {
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.drawImage(waitingLayer.canvas, 0, 0);
      ctx.restore();
    }
  }
  function clear() {
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    scene.clear();
    reactions.reset();
    refs.bookMesh = undefined;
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
      ["face", "head", "companion"].some((k) => k in data && opts[k] !== data[k])
    )
      sound.play("dress");
    const rebuild =
      !pose ||
      ["head", "color", "face", "stage", "lashes", "companion"].some(
        (k) => k in data && data[k] !== opts[k],
      );
    if (data.environment !== undefined && opts.environment !== data.environment) reactions.refresh();
    Object.assign(opts, data);
    if (!stageIds.includes(opts.stage)) opts.stage = 0;
    if(data.stride!==undefined || (strideMode && opts.stage<3)){
      strideMode = opts.stage<3 ? "" : data.stride;
      if (strideMode === "stroll") strollSide = Math.random() < 0.5 ? -1 : 1;
      if (!strideMode) reactions.endWalk();
      strideStart=now();
      opts.walk=opts.phase=opts.travel=0;
      scene.rotation.y=(opts.yaw??0)*Math.PI/180;
      if (strideMode) {reactions.startWalk();}
    }
    scene.position.x = opts.stage >= 3 ? opts.travel ?? 0 : 0;
    if (data.yaw !== undefined) scene.rotation.y = data.yaw * Math.PI / 180;
    if (!rebuild && data.fits) {
      adjustHead?.(data.fits);
      adjustFace?.(data.fits);
    }
    if (rebuild) {
      clear();
      pose = build();
      if (!support && !(still && friendOnly)) ground();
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
      ms - prev < (reactions.active() ? 32 : 65) ||
      document.hidden ||
      host.hidden
    )
      return;
    prev = ms;
    paint();
  }
  function destroy() {
    stop = true;
    reactions.destroy();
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
    ...reactions.api,
    destroy,
    customize,
  };
}
