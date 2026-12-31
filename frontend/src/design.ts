import { retired, collectionFor } from "./lib/pomi/accessories/collections";
import { reactions } from "./lib/pomi/reactions/catalog";
import { startStudio } from "./studio";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./design.css";
import { createPet, type PomiState } from "./lib/pomi/pomi.js";
import { worldStyle, toAppearance } from "./lib/pomi/appearance";
import { STAGES } from "./lib/pet";
import {
  LOOK_ITEMS,
  DEFAULT_LOOK,
  type PetLook,
  type LookCategory,
} from "./lib/petLook";
import { needMood } from "./lib/tamagotchi";

const get = (id: string) => document.getElementById(id)!;
const look: PetLook = { ...DEFAULT_LOOK, head: "none", scene: "woods" };
let stage = 5;
const pet = createPet(get("pet"), {
  appearance: toAppearance(stage, look),
  muted: true,
  onPat() {
    affection.value = "100";
    get("affectionText").textContent = "100%";
    pet.setLonely(false);
  },
  onBusyChange(busy) {
    document
      .querySelectorAll<HTMLButtonElement | HTMLInputElement>(
        "#walk,#stroll,#cross,#actions button,#again,#auto,#eat,#play,#fed,#fun,#affection"
      )
      .forEach((control) => (control.disabled = busy));
    if (!busy) sync();
  },
});
const fed = get("fed") as HTMLInputElement;
const affection = get("affection") as HTMLInputElement;
const fun = get("fun") as HTMLInputElement;
let last = "celebrate";

function highlight(id: string) {
  document
    .querySelectorAll<HTMLButtonElement>("#actions button,#auto,#eat,#play")
    .forEach((button) => {
      button.setAttribute("aria-pressed", String(button.id === id));
    });
}
function run(id: string) {
  pet.customize({ stride: "" });
  highlight(id);
  if (id !== "idle") last = id;
  if (id === "idle" || reactions[id]?.mode === "state")
    pet.setState(id as PomiState);
  else pet.react(id);
}
function sync() {
  get("fedText").textContent = fed.value + "%";
  get("funText").textContent = fun.value + "%";
  get("affectionText").textContent = affection.value + "%";
  const lonely = +affection.value === 0;
  pet.setLonely(lonely);
  const mood = needMood(+fed.value, +fun.value);
  get("status").textContent = {
    hungry: "Com fome, ele fica cansado.",
    bored: "Com pouca diversão, ele apoia o rosto nas mãos.",
    happy: lonely
      ? "Sem carinho, ele fica triste, entediado e cansado entre as ações."
      : "Tudo bem com o Pomyo. Simulação local.",
  }[mood];
  run(mood === "happy" ? "idle" : mood);
  if (mood === "happy") highlight("auto");
}
for (const [id, { label, mode }] of Object.entries(reactions)) {
  if (mode !== "action" && mode !== "state") continue;
  const button = document.createElement("button");
  button.textContent = label;
  button.id = id;
  button.onclick = () => run(id);
  get("actions").append(button);
}
function update() {
  lashesMenu.hidden = stage !== 5;
  get("steps").hidden = stage < 3;
  pet.customize({ stride: "" });
  get("eat").textContent = stage < 3 ? "Regar" : "Alimentar";
  get("title").textContent = STAGES[stage].name;
  get("stage").style.background =
    worldStyle(look.scene)?.background ?? "#ffe4d9";
  get("note").textContent =
    stage !== 5 && look.palette !== "classic"
      ? "A paleta aparece no Tomatão."
      : "Clique no Pomyo para fazer carinho.";
  pet.customize(toAppearance(stage, look), { feedback: true });
  studio.refresh();
}
function menu(
  label: string,
  items: string[][],
  current: string,
  onChange: (id: string) => void
) {
  const field = document.createElement("label");
  field.textContent = label;
  const select = document.createElement("select");
  const groups = new Map<string, HTMLOptGroupElement>();
  for (const [id, name, collection] of items) {
    const option = new Option(name, id);
    if (!collection) {
      select.add(option);
      continue;
    }
    let group = groups.get(collection);
    if (!group) {
      group = document.createElement("optgroup");
      group.label = collection;
      groups.set(collection, group);
      select.append(group);
    }
    group.append(option);
  }
  select.value = current;
  select.onchange = () => {
    onChange(select.value);
    update();
  };
  field.append(select);
  get("looks").append(field);
  return field;
}
menu(
  "Estágio",
  STAGES.map((s, i) => [String(i), s.name]),
  String(stage),
  (v) => (stage = +v)
);
const labels = {
  head: "Cabeça",
  face: "Rosto",
  palette: "Cor",
  expression: "Expressão",
  scene: "Cenário",
  companion: "Companheiro",
};
for (const key of Object.keys(labels) as LookCategory[]) {
  menu(
    labels[key],
    LOOK_ITEMS.filter((i) => i.category === key && ((key !== "head" && key !== "face") || !retired[key].includes(i.id))).map((i) => [
      i.id, i.name, (key === "head" || key === "face") && i.id !== "none" ? collectionFor(key, i.id).name : ""
    ]),
    look[key],
    (v) => {
      Object.assign(look, { [key]: v });
      if (key === "head" || key === "face")
        (get("slot") as HTMLSelectElement).value = key;
      if (key === "expression" && !(get("auto") as HTMLButtonElement).disabled)
        run("idle");
    }
  );
}
const lashesMenu = menu("Cílios", [["off", "Sem cílios"], ["on", "Com cílios"]], "off", v => {
  look.lashes = v === "on";
});
fed.oninput = fun.oninput = affection.oninput = sync;
get("eat").onclick = () => {
  fed.value = "100";
  get("fedText").textContent = "100%";
  run("eat");
};
get("play").onclick = () => {
  fun.value = "100";
  get("funText").textContent = "100%";
  run("play");
};
get("again").onclick = () => run(last);
get("auto").onclick = () => {
  fed.value = fun.value = affection.value = "80";
  sync();
};
get("audio").onclick = () => {
  const button = get("audio");
  const muted = button.getAttribute("aria-pressed") === "true";
  pet.setMuted(muted);
  button.textContent = muted ? "Som desligado" : "Som ligado";
  button.setAttribute("aria-pressed", String(!muted));
};
get("walk").onclick = () => pet.customize({ stride: "walk" });
get("stroll").onclick = () => pet.customize({ stride: "stroll" });
get("cross").onclick = () => pet.customize({ stride: "cross" });
get("stopWalk").onclick = () => pet.customize({ stride: "" });
const studio = startStudio(
  pet,
  look,
  () => stage,
  (i) => {
    stage = i;
    get("looks").querySelector("select")!.value = String(i);
    update();
  }
);
update();
sync();
