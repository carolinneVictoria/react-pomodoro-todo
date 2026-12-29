import * as T from "three";
/** Cria uma instância independente dentro de um elemento vazio. */
export function createPet(host, { idleMs = 60000, napMs = 8000 } = {}) {
  const now = Date.now;
  let last = now(),
    mode = 0,
    end = false,
    love = 0,
    joy = 0,
    frame,
    disposed = false;
  const pet = document.createElement("button");
  pet.type = "button";
  pet.setAttribute("aria-label", "Fazer carinho no Pomi");
  pet.style.cssText =
    "position:relative;display:block;width:100%;aspect-ratio:1.24;padding:0;border:none;background:transparent;cursor:pointer;touch-action:manipulation";
  pet.innerHTML =
    '<canvas style="display:block;width:100%;height:100%;position:absolute;inset:0"></canvas><span aria-hidden="true" style="position:absolute;right:12%;top:9%;font:bold 26px sans-serif;color:#e75540"></span>';
  host.append(pet);
  const bubble = pet.lastElementChild;
  const $ = (s) =>
    s === "#pet" ? pet : s === "#bubble" ? bubble : pet.firstElementChild;
  function wake() {
    last = now();
  }
  function pat() {
    wake();
    love = now() + 1800;
  }
  pet.onclick = pat;
  function setState(state) {
    const i = ["idle", "focus", "shortBreak", "longBreak", "sleep"].indexOf(
      state,
    );
    if (i === -1) throw new Error("Estado inválido: " + state);
    mode = i === 0 ? 0 : i - 1;
    end = i !== 0;
    wake();
    love = joy = 0;
  }
  function celebrate() {
    wake();
    joy = now() + 3000;
  }
  function destroy() {
    disposed = true;
    cancelAnimationFrame(frame);
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    renderer.dispose?.();
    pet.remove();
  }
  // Geometria, materiais e luz
  const canvas = $("canvas"),
    scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1.95, 1.95, 1.57, -1.57, 0.1, 30);
  cam.position.set(0, 1.4, 9);
  cam.lookAt(0, 0, 0);
  function group(parent) {
    let g = new T.Group();
    parent.add(g);
    return g;
  }
  const root = group(scene),
    body = group(root),
    face = group(body),
    top = group(body);
  const red = 0xff4934,
    black = 0x341718;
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
    let o = mesh(parent, new T.SphereGeometry(1, 36, 26), c, x, y, z, shine);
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
  let fruit = ball(body, red, 0, -0.19, 0, 1.17, 0.98, 1, 0.085);
  let geo = fruit.geometry,
    p = geo.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      r = Math.hypot(x, z),
      f = 1 - 0.065 * y + 0.025 * Math.cos(5 * Math.atan2(z, x)) * r * r;
    p.setXYZ(i, x * f, y - (y > 0 ? 0.15 * Math.exp(-7 * r * r) : 0), z * f);
    let v = 1 - (y > 0 ? 0.48 * Math.exp(-4 * r * r) : 0.23 * y * y);
    colors.push(v, v, v);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  fruit.material.vertexColors = true;
  geo.computeVertexNormals();
  face.position.y = -0.13;
  let eyes = [],
    arms = [];
  for (let s of [-1, 1]) {
    let eye = group(face);
    eye.position.set(s * 0.395, 0.075, 0.94);
    eyes.push(eye);
    ball(eye, black, 0, 0, 0, 0.083, 0.115, 0.062, 0.075);
    ball(eye, 0xfffbee, -0.021, 0.045, 0.056, 0.021, 0.024, 0.012);
    let cheek = ball(
      face,
      0xff897e,
      s * 0.605,
      -0.075,
      0.87,
      0.14,
      0.07,
      0.023,
    );
    cheek.rotation.y = s * 0.49;
    let arm = ball(body, red, s * 1.085, -0.55, 0.31, 0.185, 0.28, 0.21);
    arm.rotation.z = -s * 0.5;
    arms.push(arm);
    ball(
      root,
      0xff5337,
      s * 0.524,
      -1.008,
      0.55,
      0.302,
      0.225,
      0.35,
      0.055,
    ).rotation.y = s * 0.28;
  }
  let smile = line(
    face,
    black,
    0.024,
    [-0.113, -0.032, 1.009],
    [0, -0.101, 1.017],
    [0.113, -0.032, 1.009],
  );
  for (let s of [-1, 1])
    ball(smile, black, s * 0.113, -0.032, 1.009, 0.024, 0.024, 0.024);
  let mouth = ball(face, black, 0, -0.07, 1.02, 0.06, 0.076, 0.032);
  top.position.y = 0.577;
  for (let j = 0; j < 6; j++) {
    let g = group(top);
    g.rotation.y = (j * Math.PI) / 3 + 0.18;
    let leaf = ball(
      g,
      [0x83bd43, 0x78ad39, 0x599632][j % 3],
      0,
      0.055,
      0.369,
      0.225,
      0.081,
      0.448,
      0.045,
    );
    let a = leaf.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      let z = a.getZ(i);
      a.setX(i, a.getX(i) * (1 - 0.36 * z));
      a.setY(
        i,
        a.getY(i) + 1.15 * (1 - z * z) - 1.6 * z + (j % 2 ? 0.48 : 0) * z,
      );
    }
    leaf.geometry.computeVertexNormals();
  }
  line(top, 0x609932, 0.079, [0, 0.06, 0], [0.025, 0.303, 0], [0.172, 0.51, 0]);
  ball(top, 0x609932, 0.172, 0.51, 0, 0.079, 0.079, 0.079);
  let sprout = ball(top, 0x8bc544, -0.145, 0.36, 0, 0.239, 0.102, 0.115);
  sprout.rotation.z = -0.46;
  scene.add(new T.HemisphereLight(0xfff5ed, 0xffb3a0, 1.66));
  function light(c, x, y, z, k) {
    let l = new T.DirectionalLight(c, k);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xfff5de, -4, 6, 4, 2.05);
  light(0xffe9bf, 3, 3, -4, 3.2);
  canvas.style.background =
    "radial-gradient(ellipse 35% 5% at 50% 89%, #a9472359,transparent),radial-gradient(ellipse 41% 9% at 50% 89%,#bb623622,transparent)";
  // Se WebGL não estiver disponível, desenha a mesma malha no Canvas 2D.
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(992, 800, false);
  } catch {
    const W = 620,
      H = 500;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d"),
      img = ctx.createImageData(W, H),
      buf = img.data,
      Z = new Float32Array(W * H);
    let prev = -100;
    const normal = new T.Matrix3(),
      v = new T.Vector3(),
      n = new T.Vector3(),
      a = new Float32Array(30000);
    cam.updateMatrixWorld();
    renderer = {
      render() {
        let stamp = performance.now();
        if (stamp - prev < 40) return;
        prev = stamp;
        scene.updateMatrixWorld();
        Z.fill(-100);
        buf.fill(0);
        scene.traverseVisible((o) => {
          if (!o.isMesh) return;
          let { position: P, normal: N, color: C } = o.geometry.attributes,
            I = o.geometry.index.array,
            c = o.material.color;
          normal.getNormalMatrix(o.matrixWorld);
          for (let i = 0; i < P.count; i++) {
            v.fromBufferAttribute(P, i)
              .applyMatrix4(o.matrixWorld)
              .applyMatrix4(cam.matrixWorldInverse);
            n.fromBufferAttribute(N, i).applyNormalMatrix(normal);
            let k = i * 6,
              d = Math.max(0, -0.49 * n.x + 0.73 * n.y + 0.49 * n.z),
              rim = Math.max(0, 0.514 * n.x + 0.514 * n.y - 0.686 * n.z),
              q = C ? C.getX(i) : 1,
              h =
                o.material.specular.r *
                1.3 *
                Math.pow(
                  Math.max(0, -0.27 * n.x + 0.49 * n.y + 0.829 * n.z),
                  26,
                );
            a[k] = W / 2 + (v.x * W) / 3.9;
            a[k + 1] = H / 2 - (v.y * H) / 3.14;
            a[k + 2] = v.z;
            a[k + 3] =
              255 *
              Math.sqrt(Math.min(1, c.r * q * (0.55 + 0.65 * d + rim) + h));
            a[k + 4] =
              255 *
              Math.sqrt(
                Math.min(
                  1,
                  c.g * q * (0.37 + 0.16 * n.y + 0.59 * d + 0.81 * rim) +
                    h * 0.8,
                ),
              );
            a[k + 5] =
              255 *
              Math.sqrt(
                Math.min(
                  1,
                  c.b * q * (0.32 + 0.14 * n.y + 0.47 * d + 0.56 * rim) +
                    h * 0.65,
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
        ctx.putImageData(img, 0, 0);
      },
    };
  }
  let next = 3,
    look = 0;
  $("#pet").onpointermove = (e) => {
    const rect = pet.getBoundingClientRect();
    look = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
  };
  $("#pet").onpointerleave = () => (look = 0);
  function animate(ms) {
    if (disposed) return;
    frame = requestAnimationFrame(animate);
    let t = ms / 1000,
      happy = now() < love || now() < joy,
      sleep =
        !happy &&
        (mode === 3 ||
          (!end && now() - last > idleMs) ||
          (mode === 2 && end && now() - last > napMs)),
      rest = mode && end && !sleep;
    if (t > next + 0.19) next = t + 2 + Math.random() * 4;
    let blink =
      sleep || happy
        ? 0.11
        : 1 -
          0.96 *
            Math.max(
              0,
              Math.sin(Math.PI * Math.min(1, Math.max(0, (t - next) / 0.19))),
            );
    let breath = Math.sin(t * (sleep ? 1.65 : 2.55)),
      hop = happy ? 0.14 * Math.abs(Math.sin(t * 7)) : 0;
    root.position.y = hop;
    body.scale.y = 1 + breath * 0.017 - (sleep ? 0.065 : 0);
    body.position.y = (body.scale.y - 1) * 0.85;
    body.rotation.y +=
      (look + 0.055 * Math.sin(t * 0.9) - body.rotation.y) * 0.08;
    body.rotation.x +=
      ((sleep ? 0.22 : end && !mode ? 0.07 : 0) - body.rotation.x) * 0.08;
    body.rotation.z = happy
      ? 0.09 * Math.sin(10 * t)
      : rest
        ? 0.07 * Math.sin(3 * t)
        : 0.024 * Math.sin(t);
    top.rotation.z =
      0.054 * Math.sin(3 * t) + (happy ? 0.18 * Math.sin(11 * t) : 0);
    eyes.forEach((e, i) => {
      e.children[1].visible = blink > 0.4;
      e.scale.y = blink;
      e.rotation.z = (i ? 1 : -1) * (happy ? -0.26 : sleep ? 0.13 : 0);
      arms[i].rotation.z =
        (i ? -1 : 1) *
        (happy ? 1.6 + 0.4 * Math.sin(t * 11) : 0.5 + 0.08 * breath);
    });
    mouth.visible = !!sleep;
    smile.visible = !sleep;
    let msg = happy ? "♥" : sleep ? "z ᶻ" : "";
    if ($("#bubble").textContent !== msg) $("#bubble").textContent = msg;
    renderer.render(scene, cam);
  }
  frame = requestAnimationFrame(animate);
  return { setState, pat, wake, celebrate, destroy };
}
