// Presentation only. Never reorder catalog entries to group pieces.
export const collections: {
  id: string;
  name: string;
  head: string[];
  face: string[];
}[] = [
  {
    id: "classic",
    name: "Clássicos",
    head: [
      "bow",
      "straw",
      "flower",
      "crown",
      "beanie",
      "headphones",
      "cowboy",
      "bunny",
      "beret",
      "star",
    ],
    face: [
      "glasses",
      "mustache",
      "sunglasses",
      "kitty",
      "monocle",
      "patch",
      "square",
    ],
  },
  {
    id: "enchanted",
    name: "Bosque encantado",
    head: ["mushroom", "cub", "wizard", "honeybee"],
    face: ["heartframes", "muzzle", "stardust", "pacifier"],
  },
  {
    id: "halloween",
    name: "Halloween",
    head: ["pumpkin", "batwings", "ghost", "spider"],
    face: ["stitches", "fangs", "lolly", "mask"],
  },
  { id: "garden", name: "Jardim", head: ["butterfly"], face: ["daisies"] },
  { id: "living", name: "Sala", head: ["sleepycat"], face: ["cookie"] },
  { id: "bedroom", name: "Quarto", head: ["nightcap"], face: ["dreams"] },
  { id: "beach", name: "Praia", head: ["crab"], face: ["snorkel"] },
  { id: "winter", name: "Inverno", head: ["earflaps"], face: ["carrot"] },
  { id: "night", name: "Noite", head: ["moon"], face: ["starframes"] },
  { id: "woods", name: "Bosque", head: ["acorn"], face: ["fox"] },
  { id: "candy", name: "Docelândia", head: ["donut"], face: ["sweet"] },
  { id: "rain", name: "Chuvinha", head: ["frog"], face: ["drops"] },
  { id: "cosmos", name: "Cosmos", head: ["saturn"], face: ["visor"] },
];
export function collectionFor(slot: "head" | "face", id: string) {
  return (
    collections.find((group) => group[slot].includes(id)) ?? collections[0]
  );
}
