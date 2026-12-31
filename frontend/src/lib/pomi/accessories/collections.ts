type Slot = "head" | "face";
type Collection = { id: string; name: string; head: string[]; face: string[] };
export const scenePieces = {
  garden: "wreath",
  living: "caramel",
  bedroom: "nightcap",
  beach: "snorkel",
  winter: "ski",
  night: "starmage",
  woods: "wheat",
  candy: "chef",
  rain: "rainhat",
  cosmos: "antenna",
};
const {
  garden,
  living,
  bedroom,
  beach,
  winter,
  night,
  woods,
  candy,
  rain,
  cosmos,
} = scenePieces;
export const collections: Collection[] = [
  {
    id: "basic",
    name: "Básicos",
    head: [
      "bow",
      "straw",
      "flower",
      "beanie",
      "headphones",
      "beret",
      "bucket",
      "bearband",
    ],
    face: [
      "glasses",
      "mustache",
      "sunglasses",
      "square",
      "oval",
      "freckles",
      "plaster",
      "kitty",
    ],
  },
  {
    id: "scenes",
    name: "Cenários",
    head: [garden, bedroom, night, candy, rain, cosmos],
    face: [living, beach, winter, woods],
  },
  {
    id: "fantasy",
    name: "Fantasia",
    head: ["crown", "cowboy", "bunny", "star"],
    face: ["monocle", "patch", "starframes", "visor"],
  },
  {
    id: "enchanted",
    name: "Bosque Encantado",
    head: ["mushroom", "cub", "wizard", "honeybee"],
    face: ["heartframes", "muzzle", "stardust", "pacifier"],
  },
  {
    id: "halloween",
    name: "Halloween",
    head: ["pumpkin", "batwings", "ghost", "spider"],
    face: ["stitches", "fangs", "lolly", "mask"],
  },
];
// Keep v15 indices valid for existing looks, without offering retired prototypes.
export const retired = {
  head: [
    "butterfly",
    "sleepycat",
    "crab",
    "earflaps",
    "moon",
    "acorn",
    "donut",
    "frog",
    "saturn",
  ],
  face: ["daisies", "cookie", "dreams", "carrot", "fox", "sweet", "drops"],
};
export function collectionFor(slot: Slot, id: string) {
  return (
    collections.find((group) => group[slot].includes(id)) ?? collections[0]
  );
}
export function collectionsFor(slot: Slot) {
  return collections.filter((group) => group[slot].length > 0);
}
