import * as celebrate from "./celebrate.js";
import * as shy from "./shy.js";
import * as magic from "./magic.js";
import * as pat from "./pat.js";
import * as hungry from "./hungry.js";
import * as bored from "./bored.js";
import * as sad from "./sad.js";
import * as surprise from "./surprise.js";
import * as sneeze from "./sneeze.js";
import * as dance from "./dance.js";
import * as stretch from "./stretch.js";
import * as zen from "./zen.js";
import * as cold from "./cold.js";
import * as stars from "./stars.js";
import * as wondering from "./wondering.js";
import * as read from "./read.js";
import * as yawn from "./yawn.js";
import * as sleep from "./sleep.js";
import * as eat from "./eat.js";
import * as play from "./play.js";
import * as happy from "./happy.js";
export const reactions = {
  celebrate: {
    label: "Comemorar",
    mode: "action",
    duration: 3000,
    module: celebrate,
  },
  shy: { label: "Vergonha", mode: "action", duration: 3250, module: shy },
  magic: { label: "Estrelinha", mode: "action", duration: 3250, module: magic },
  pat: { label: "Carinho", mode: "action", duration: 1900, module: pat },
  hungry: { label: "Cansado", mode: "state", duration: null, module: hungry },
  bored: { label: "Tédio", mode: "state", duration: null, module: bored },
  sad: { label: "Triste", mode: "state", duration: null, module: sad },
  surprise: {
    label: "Surpresa",
    mode: "action",
    duration: 3250,
    module: surprise,
  },
  sneeze: { label: "Espirrar", mode: "action", duration: 3250, module: sneeze },
  dance: { label: "Dançar", mode: "action", duration: 3250, module: dance },
  stretch: {
    label: "Espreguiçar",
    mode: "action",
    duration: 3250,
    module: stretch,
  },
  zen: { label: "Meditar", mode: "action", duration: 3250, module: zen },
  cold: { label: "Frio", mode: "action", duration: 3250, module: cold },
  stars: {
    label: "Olhar o céu",
    mode: "action",
    duration: 3250,
    module: stars,
  },
  wondering: {
    label: "Curioso",
    mode: "action",
    duration: 4710,
    module: wondering,
  },
  read: { label: "Ler", mode: "action", duration: 12000, module: read },
  yawn: { label: "Bocejar", mode: "action", duration: 3250, module: yawn },
  sleep: { label: "Dormir", mode: "state", duration: null, module: sleep },
  eat: { label: "Alimentar", mode: "care", duration: 3250, module: eat },
  play: { label: "Brincar", mode: "care", duration: 3250, module: play },
  happy: {
    label: "Radiante",
    mode: "expression",
    duration: null,
    module: happy,
  },
};
export function duration(id) {
  return reactions[id]?.duration ?? 3250;
}
