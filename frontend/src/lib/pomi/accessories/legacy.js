// These six models were authored before anchorPoint. The slot is the original
// baked light block, independent of catalog lookup. New models use mount.js.
const legacy = {
  bow: {
    slot: 1,
    pivot: [0, 0.14, 0.48],
    normal: { position: [-0.032, -0.058, 0.49], rotation: [-0.015, 0, 0] },
    round: {
      position: [-0.058, 0.31, 0.338],
      rotation: [0, 0, 0.06],
      scale: [0.93, 0.93, 0.93],
    },
  },
  straw: {
    slot: 2,
    normal: {
      position: [0, 0.011, -0.121],
      rotation: [-0.089, 0, 0],
      scale: [1, 0.88, 1],
    },
    round: {
      position: [0, 0.47, -0.042],
      rotation: [-0.035, 0, 0],
      scale: [0.975, 0.86, 0.975],
    },
  },
  flower: {
    slot: 3,
    pivot: [0, 0, 0],
    normal: {
      position: [0.36, -0.012, 0.68],
      rotation: [-0.68, 0.46, 0, "YXZ"],
    },
    round: {
      position: [0.427, 0.462, 0.7],
      rotation: [-0.645, 0.548, 0, "YXZ"],
      scale: [0.96, 0.96, 0.96],
    },
  },
  crown: {
    slot: 4,
    normal: { position: [0, 0.045, 0], scale: [1, 0.9, 1] },
    round: { position: [0, 0.622, 0], scale: [0.95, 0.95, 0.95] },
  },
  beanie: {
    slot: 5,
    normal: {
      position: [0, 0.016, -0.133],
      rotation: [-0.105, 0, -0.048],
      scale: [1, 0.9, 1],
    },
    round: {
      position: [0, 0.463, -0.028],
      rotation: [-0.045, 0, -0.055],
      scale: [1.08, 1, 1.13],
    },
  },
  headphones: {
    slot: 6,
    normal: {
      position: [0, 0.016, -0.128],
      rotation: [-0.118, 0, 0.032],
      scale: [0.935, 1, 1],
    },
    round: {
      position: [0, 0.52, -0.072],
      rotation: [-0.07, 0, 0],
      scale: [0.926, 0.862, 0.935],
    },
    mature: {
      position: [0, 0.628, -0.078],
      rotation: [-0.085, 0, -0.018],
      scale: [0.946, 0.958, 1],
    },
  },
};

export function legacyMount(id, stage, standardFit) {
  const item = Object.hasOwn(legacy, id) ? legacy[id] : null;
  const fitted = !!item?.mature && stage === 5 && !standardFit;
  const bodySpace = stage < 2 || fitted;
  const transform = fitted
    ? item.mature
    : stage < 2
    ? item?.round
    : item?.normal;
  return {
    fitted,
    lightIndex: fitted
      ? 28
      : (item?.slot ?? 0) + (stage <= 2 ? 7 * (3 - stage) : 0),
    pivot: item ? item.pivot ?? [0, 0.14, 0] : undefined,
    attach(body, top, group) {
      const parent = group(!item || bodySpace ? body : top);
      if (transform) {
        parent.position.set(...transform.position);
        if (transform.rotation) parent.rotation.set(...transform.rotation);
        if (transform.scale) parent.scale.set(...transform.scale);
      }
      // Children of top are already traversed. Only these meshes need a second pass.
      return { parent, extraBakeGroup: item && bodySpace ? parent : null };
    },
  };
}
