import { rim } from "./rim.js";
export default function snorkel(parent, { line, ball, young, mesh }) {
  const teal = 0x148f9c,
    aqua = 0x59e5dd;
  const loop = [
    [0, 0.131],
    [0.326, 0.262],
    [0.559, 0.216],
    [0.655, 0.093],
    [0.632, -0.118],
    [0.513, -0.21],
    [0.259, -0.194],
    [0.111, -0.126],
    [0, -0.051],
  ];
  const outline = [
    ...loop,
    ...loop
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  const points = outline.map(([x, y]) => [
    x,
    y,
    0.051 - x * x * (young ? 0.54 : 0.46),
  ]);
  rim(parent, mesh, teal, 0.069, points);
  rim(
    parent,
    mesh,
    aqua,
    0.045,
    points.map(([x, y, z]) => [x, y, z + 0.036])
  );
  for (const s of [-1, 1]) {
    line(
      parent,
      teal,
      0.041,
      [s * 0.633, 0.026, -0.153],
      [s * 0.788, 0.047, -0.362],
      [s * 0.905, 0.064, young ? -0.693 : -0.56]
    );
    ball(parent, 0xffce52, s * 0.663, 0.028, -0.116, 0.047, 0.069, 0.047);
  }
  line(
    parent,
    aqua,
    0.047,
    [0, -0.251, 0.042],
    [0.453, -0.328, -0.027],
    [0.812, -0.253, -0.354],
    [0.898, 0.092, -0.456],
    [0.925, 0.493, -0.51],
    [1.034, 0.644, -0.55]
  );
  ball(parent, 0x116777, 0, -0.224, 0.035, 0.129, 0.055, 0.059);
  ball(parent, 0xffba3b, 0, -0.23, 0.079, 0.074, 0.061, 0.042);
  line(
    parent,
    0xff9f2a,
    0.072,
    [0.971, 0.58, -0.53],
    [1.032, 0.644, -0.55],
    [1.09, 0.68, -0.55]
  );
}
