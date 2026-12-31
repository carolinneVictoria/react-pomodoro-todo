export const companions = [
  { id: "none", name: "Nenhum" },
  { id: "ghost", name: "Fantasminha" },
  { id: "honeybee", name: "Abelhinha" },
  { id: "spider", name: "Aranhinha" },
  { id: "sleepycat", name: "Gatinho" },
] as const;
export type Companion = (typeof companions)[number]["id"];
export const formerPins = companions.slice(1).map((item) => item.id);
export function migrateLook<T extends { head: string; companion?: Companion }>(
  look: T
) {
  const oldPet = formerPins.find((id) => id === look.head);
  const head = oldPet
    ? "none"
    : look.head === "bearband"
    ? "cub"
    : look.head === "wizard"
    ? "starmage"
    : look.head;
  return {
    ...look,
    head,
    companion: oldPet ?? look.companion ?? "none",
  } as T & { companion: Companion };
}
