import { headItems, faceItems } from "./catalog.ts";
import { headBuilders, faceBuilders } from "./builders.js";
import { mount } from "./mount.js";
import { legacyMount } from "./legacy.js";

const stems = {
  closed: [
    [0.02, 0.22, -0.024],
    [-0.057, 0.342, -0.083],
    [-0.18, 0.359, -0.145],
  ],
  beanie: [
    [0.02, 0.212, -0.045],
    [-0.052, 0.302, -0.12],
    [-0.183, 0.31, -0.175],
  ],
  crown: [
    [0.027, 0.37, 0],
    [0.006, 0.615, 0.022],
    [-0.158, 0.779, 0.052],
  ],
  headphones: [
    [0.026, 0.304, 0.024],
    [-0.008, 0.483, 0.061],
    [-0.118, 0.615, 0.084],
  ],
  open: [
    [0.026, 0.299, 0],
    [-0.082, 0.49, 0],
  ],
};

// Keep the glove and sleep letters clear of the silhouette.
export function headClearance(index) {
  const id = headItems[index]?.id;
  return {
    raisedGlove: [
      "straw",
      "crown",
      "beanie",
      "wizard",
      "chef",
      "rainhat",
      "starmage",
      "bucket",
      "antenna",
      "bearband",
      "wreath",
      "mushroom",
      "pumpkin",
      "nightcap",
      "earflaps",
      "acorn",
      "frog",
      "donut",
      "crab",
      "sleepycat",
    ].includes(id),
    sleepX: id === "headphones" ? 1.29 : 1.07,
  };
}

export function placement({ head, face, stage, fits }, standardFit = false) {
  const hat = headItems[head] ?? headItems[0],
    accessory = faceItems[face] ?? faceItems[0];
  const { id, covered = false } = hat;
  const young = stage < 2;
  const legacy = legacyMount(id, stage, standardFit);
  const masked = accessory.id === "mask";
  const glasses = ["glasses", "sunglasses"].includes(accessory.id);
  const stem =
    id === "beanie"
      ? stems.beanie
      : covered
      ? stems.closed
      : id === "crown"
      ? stems.crown
      : id === "headphones"
      ? stems.headphones
      : stems.open;
  return {
    covered,
    stem,
    lowBrim: id === "rainhat" || id === "bucket",
    sproutHeight: covered ? 0.247 : id === "crown" ? 0.83 : 0.706,
    masked,
    showMouth:
      !masked &&
      ![
        "mustache",
        "muzzle",
        "pacifier",
        "stitches",
        "fangs",
        "snorkel",
        "fox",
      ].includes(accessory.id),
    brow: masked ? [0.201, 1.089] : [0.224, 0.923],
    lightIndex: legacy.lightIndex,
    attach(body, top, faceGroup, tools) {
      const { parent, extraBakeGroup } = legacy.attach(body, top, tools.group);
      const faceParent = tools.group(faceGroup);
      const kit = { ...tools, young, fitted: legacy.fitted };
      return {
        extraBakeGroup,
        adjustHead: mount(
          parent,
          hat,
          headBuilders[id],
          kit,
          "head",
          stage,
          fits,
          legacy.pivot
        ),
        adjustFace: mount(
          faceParent,
          accessory,
          faceBuilders[accessory.id],
          kit,
          "face",
          stage,
          fits
        ),
      };
    },
    contact(x, y, bell) {
      let q = 1;
      if (
        id === "mushroom" ||
        id === "wizard" ||
        [
          "pumpkin",
          "chef",
          "rainhat",
          "starmage",
          "bucket",
          "wreath",
          "nightcap",
          "earflaps",
          "acorn",
          "frog",
          "donut",
          "crab",
          "sleepycat",
        ].includes(id)
      ) {
        const edge = young ? 0.65 : 0.74;
        q *= 1 - 0.36 * bell((y - edge) / 0.174, x / 0.89);
      }
      if (
        ["honeybee", "ghost", "spider", "butterfly", "moon", "saturn"].includes(
          id
        )
      )
        q *=
          1 -
          0.32 * bell((x - 0.39) / 0.21, (y - (young ? 0.5 : 0.625)) / 0.18);
      if (id === "cowboy" || id === "beret") {
        const brim =
          id === "cowboy" ? (young ? 0.545 : 0.689) : young ? 0.64 : 0.8;
        q *= 1 - 0.43 * bell((y - brim) / 0.14, x / 0.85);
      }
      if (id === "star")
        q *=
          1 - 0.34 * bell((y - (young ? 0.48 : 0.63)) / 0.19, (x - 0.52) / 0.2);
      if (accessory.id === "heartframes") {
        const d = Math.hypot(Math.abs(x) - 0.36, y - 0.025);
        q *= 1 - 0.16 * bell((d - 0.208) / 0.066, 0);
      }
      if (accessory.id === "muzzle" || accessory.id === "pacifier")
        q *= 1 - 0.38 * bell(x / 0.213, (y + 0.119) / 0.132);
      if (glasses) {
        const radius = Math.hypot(Math.abs(x) - 0.36, y + 0.005);
        q *= 1 - 0.22 * bell((radius - 0.223) / 0.043, 0);
      }
      return q;
    },
  };
}
