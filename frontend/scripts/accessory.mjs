// Run from frontend via npm run accessory -- head wizard "Mago" top closed
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const dir = fileURLToPath(
  new URL("../src/lib/pomi/accessories/", import.meta.url),
);
const [slot, id, name, anchor, cover] = process.argv.slice(2);
const anchors = {
  head: ["top", "back", "side", "front"],
  face: ["eyes", "cheek", "mouth"],
};
if (
  !["head", "face"].includes(slot) ||
  !anchors[slot].includes(anchor) ||
  !name ||
  !/^[a-z][a-z0-9]*$/.test(id ?? "") ||
  id === "none" ||
  (cover && !(slot === "head" && cover === "closed"))
) {
  console.error(
    'Uso: npm run accessory -- head wizard "Mago" top closed\nCabeça: top, back, side, front. Rosto: eyes, cheek, mouth. Use closed somente para cobertura total.',
  );
  process.exit(1);
}
const file = join(dir, slot, id + ".js"),
  catalog = join(dir, "catalog.ts"),
  registry = join(dir, "builders.js");
const old = readFileSync(catalog, "utf8"),
  builders = readFileSync(registry, "utf8");
const marker = "export const " + slot + "Items = [";
const end = old.indexOf("] as const;", old.indexOf(marker));
const next =
  old.slice(0, end) +
  "  " +
  JSON.stringify({
    category: slot,
    id,
    name,
    anchor,
    unlock: "free",
    centered: true,
    ...(cover ? { covered: true } : {}),
  }) +
  ",\n" +
  old.slice(end);
const list = "export const " + slot + "Builders = {";
const updated =
  "import " +
  id +
  ' from "./' +
  slot +
  "/" +
  id +
  '.js";\n' +
  builders.replace(list, list + "\n  " + id + ",");
if (
  existsSync(file) ||
  old.includes('"' + id + '"') ||
  !old.includes(marker) ||
  end < 0 ||
  !builders.includes(list) ||
  spawnSync(process.execPath, ["--input-type=module", "--check"], {
    input: updated,
  }).status !== 0
) {
  throw Error(
    "ID já usado, inválido ou registro incompatível. Nenhum arquivo alterado.",
  );
}
writeFileSync(
  file,
  "// Origem local no ponto de encaixe. Substitua a esfera pela peça final.\nexport default function build(parent, { ball }) {\n  ball(parent, 0xffb144, 0, 0, 0, .125, .125, .125);\n}\n",
  { flag: "wx" },
);
writeFileSync(catalog, next);
writeFileSync(registry, updated);
console.log("Peça de teste criada em", file);
