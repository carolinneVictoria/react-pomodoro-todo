import { createPet, type PomiState } from "./lib/pomi/pomi.js";
import { headItems, faceItems } from "./lib/pomi/accessories/catalog";
import {
  defaults,
  resolveFit,
  type Fit,
  type Fits,
  type Slot,
} from "./lib/pomi/accessories/fit";
import { toAppearance } from "./lib/pomi/appearance";
import { STAGES } from "./lib/pet";
import type { PetLook } from "./lib/petLook";

const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
const ranges = [
  ["x", "Horizontal", -0.6, 0.6, 0],
  ["y", "Altura", -0.6, 0.6, 0],
  ["z", "Profundidade", -0.6, 0.6, 0],
  ["scale", "Escala", 0.45, 1.6, 1],
  ["rx", "Inclinação", -90, 90, 0],
  ["ry", "Giro", -90, 90, 0],
  ["rz", "Lateral", -90, 90, 0],
  ["shine", "Brilho", 0, 0.5, 0],
] as const;
const anchors = {
  top: "Topo",
  back: "Atrás do talo",
  front: "Frente do talo",
  side: "Lateral",
  cheek: "Bochecha",
  eyes: "Olhos",
  mouth: "Boca",
};
const catalog = { head: headItems, face: faceItems };
const item = (look: PetLook, s: Slot) =>
  catalog[s].find((it) => it.id === look[s])!;
const label = (look: PetLook) =>
  [item(look, "head").name, item(look, "face").name].join(" · ");
type Shot = { look: PetLook; fits: Fits };
function download(href: string, name: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  link.click();
}
function validate(data: unknown): Fits {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw Error();
  for (const [key, row] of Object.entries(data)) {
    const [s, id] = key.split(".");
    if (
      !/^(head|face)\.[a-z][a-z0-9]*(\.[0-5])?$/.test(key) ||
      id === "none" ||
      !catalog[s as Slot].some((a) => a.id === id) ||
      !row ||
      typeof row !== "object" ||
      Array.isArray(row)
    )
      throw Error();
    for (const [k, v] of Object.entries(row)) {
      if (k === "color" && typeof v === "string" && /^#[\da-f]{6}$/i.test(v))
        continue;
      const r = ranges.find((a) => a[0] === k);
      if (
        !r ||
        typeof v !== "number" ||
        !Number.isFinite(v) ||
        v < r[2] ||
        v > r[3]
      )
        throw Error();
    }
  }
  return data as Fits;
}
function frame(
  shot: Shot,
  i: number,
  yaw: number,
  size: number,
  state: PomiState = "idle",
) {
  const host = document.createElement("div");
  const model = createPet(host, {
    still: true,
    muted: true,
    size,
    appearance: { ...toAppearance(i, shot.look), fits: shot.fits, yaw },
  });
  if (state !== "idle") {
    model.setState(state);
    model.customize({});
  }
  const canvas = host.querySelector("canvas")!;
  model.destroy();
  // The snapshot leaves the positioned renderer wrapper and flows inside a tile.
  canvas.removeAttribute("style");
  return canvas;
}
const pause = () =>
  new Promise<void>((done) => requestAnimationFrame(() => done()));
export function startStudio(
  pet: ReturnType<typeof createPet>,
  look: PetLook,
  stage: () => number,
  select: (n: number) => void,
) {
  let fits = structuredClone(defaults),
    pinned: Shot | undefined,
    revision = 0,
    delay = 0;
  const snapshot = () => structuredClone({ look, fits });
  const slot = () => input("slot").value as Slot;
  const specific = () => input("scope").value === "stage";
  const key = () =>
    slot() + "." + look[slot()] + (specific() ? "." + stage() : "");
  const yaw = () => +input("yaw").value;
  const status = (msg: string) => (el("fitStatus").textContent = msg);
  const sliders: Array<() => void> = [];
  function render() {
    pet.customize({ yaw: yaw(), fits });
    el("angle").textContent = yaw() + "°";
    const version = ++revision;
    clearTimeout(delay);
    delay = window.setTimeout(async () => {
      const angle = yaw();
      for (const [id, shot] of [
        ["comparison", pinned],
        ["current", snapshot()],
      ] as const) {
        const area = el(id);
        if (!shot) {
          area.replaceChildren();
          continue;
        }
        const title = document.createElement("h3"),
          grid = document.createElement("div");
        title.textContent =
          (id === "comparison" ? "A · " : pinned ? "B · " : "") +
          label(shot.look);
        grid.className = "tiles";
        for (const [i, s] of STAGES.entries()) {
          await pause();
          if (version !== revision) return;
          const b = document.createElement("button");
          b.append(frame(shot, i, angle, 210), s.name);
          b.onclick = () => select(i);
          b.setAttribute("aria-pressed", String(i === stage()));
          grid.append(b);
        }
        area.replaceChildren(title, grid);
      }
    }, 180);
  }
  function refresh() {
    const s = slot(),
      it = item(look, s),
      empty = it.id === "none";
    (el("fields") as HTMLFieldSetElement).disabled = empty;
    el("anchor").textContent = empty
      ? "Escolha um acessório no menu de visual."
      : it.name +
        " · " +
        anchors[it.anchor] +
        (s === "head"
          ? "covered" in it
            ? " · Talo coberto"
            : " · Talo livre"
          : "") +
        (specific() ? " · " + STAGES[stage()].name : "");
    sliders.forEach((sync) => sync());
    input("tint").value = values().color ?? "#ffffff";
    render();
  }
  const values = () =>
    resolveFit(fits, slot(), look[slot()], specific() ? stage() : -1);
  function set(change: Fit) {
    fits[key()] = { ...fits[key()], ...change };
    status("Ajustes locais. Exporte o JSON antes de fechar.");
    render();
  }
  for (const [k, name, min, max, base] of ranges) {
    const label = document.createElement("label"),
      slider = document.createElement("input"),
      out = document.createElement("output");
    slider.type = "range";
    slider.min = String(min);
    slider.max = String(max);
    slider.step = max === 90 ? "1" : "0.005";
    slider.id = "fit-" + k;
    label.append(name, out, slider);
    el("sliders").append(label);
    const show = () =>
      (out.textContent =
        max === 90 ? slider.value + "°" : String(+slider.value));
    sliders.push(() => {
      const v = values()[k];
      slider.value = String(v ?? base);
      show();
      if (k === "shine" && v === undefined) out.textContent = "Original";
    });
    slider.oninput = () => {
      show();
      set({ [k]: +slider.value });
    };
  }
  input("tint").oninput = () => set({ color: input("tint").value });
  input("yaw").oninput = render;
  el("front").onclick = () => {
    input("yaw").value = "0";
    render();
  };
  el("slot").onchange = el("scope").onchange = refresh;
  el("resetFit").onclick = () => {
    delete fits[key()];
    status("Ajuste restaurado neste escopo.");
    refresh();
  };
  for (const id of ["editTab", "motionTab"])
    el(id).onclick = () => {
      el("fitPanel").hidden = id !== "editTab";
      el("motions").hidden = id !== "motionTab";
      for (const tab of ["editTab", "motionTab"])
        el(tab).setAttribute("aria-pressed", String(tab === id));
    };
  el("saveFit").onclick = () =>
    download(
      "data:application/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(fits, null, 2)),
      "Pomyo-encaixes.json",
    );
  el("loadFit").onclick = () => input("jsonFile").click();
  input("jsonFile").onchange = async () => {
    const file = input("jsonFile").files?.[0];
    if (!file) return;
    try {
      fits = validate(JSON.parse(await file.text()));
      refresh();
      status("Encaixes carregados.");
    } catch {
      status("Arquivo inválido. Mantive os ajustes anteriores.");
    }
    input("jsonFile").value = "";
  };
  el("pin").onclick = () => {
    pinned = snapshot();
    el("unpin").hidden = false;
    render();
  };
  el("unpin").onclick = () => {
    pinned = undefined;
    el("unpin").hidden = true;
    render();
  };
  const sheet = el("sheet") as HTMLButtonElement;
  sheet.onclick = async () => {
    sheet.disabled = true;
    try {
      await exportSheet(
        snapshot(),
        (msg) => (el("reviewStatus").textContent = msg),
      );
    } finally {
      sheet.disabled = false;
    }
  };
  return { refresh };
}

async function exportSheet(shot: Shot, status: (msg: string) => void) {
  const rows: [string, number, PomiState][] = [
    ["Frente", 0, "idle"],
    ["Perfil", 75, "idle"],
    ["Dormir", 0, "sleep"],
    ["Tédio", 0, "bored"],
    ["Cansado", 0, "hungry"],
  ];
  const board = document.createElement("canvas");
  board.width = 2040;
  board.height = 1560;
  const ctx = board.getContext("2d")!;
  ctx.fillStyle = "#fff6ea";
  ctx.fillRect(0, 0, 2040, 1560);
  ctx.fillStyle = "#762d44";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText("Pomyo   /   " + label(shot.look), 32, 54);
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  STAGES.forEach((s, i) => ctx.fillText(s.name, 170 + i * 340, 111));
  const warnings: string[] = [];
  for (const [r, [name, angle, state]] of rows.entries()) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#a73555";
    ctx.fillText(name, 22, 153 + r * 280);
    for (let i = 0; i < 6; i++) {
      status("Renderizando " + (r * 6 + i + 1) + " de 30…");
      await pause();
      const canvas = frame(shot, i, angle, 330, state);
      const { width: w, height: h } = canvas;
      const pixels = canvas.getContext("2d")!.getImageData(0, 0, w, h).data;
      const clipped = pixels.some(
        (v, j) =>
          v > 128 &&
          j % 4 === 3 &&
          (j < w * 4 ||
            j >= w * (h - 1) * 4 ||
            j % (4 * w) < 4 ||
            j % (4 * w) >= 4 * (w - 1)),
      );
      const x = 5 + i * 340,
        y = 147 + r * 280;
      ctx.drawImage(canvas, x, y);
      if (clipped) {
        warnings.push(STAGES[i].name + " · " + name);
        ctx.strokeStyle = "#d33b4e";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);
      }
    }
  }
  status(
    warnings.length
      ? "Confira as bordas em " + warnings.join(", ")
      : "30 renders concluídos sem cortes detectados nas bordas.",
  );
  download(
    board.toDataURL("image/png"),
    "Pomyo-" + shot.look.head + "-" + shot.look.face + ".png",
  );
}
