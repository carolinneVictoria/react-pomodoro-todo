export default function patch(face, { ball, group }) {
  const patch = group(face);
  patch.position.set(-0.536, -0.166, 0.899);
  patch.rotation.set(0, -0.47, 0.38);
  ball(patch, 0xffcc96, 0, 0, 0, 0.214, 0.092, 0.032);
  for (const j of [-1, 1]) {
    ball(patch, 0xf05d5a, 0, 0, 0.031, 0.066, 0.019, 0.011).rotation.z =
      (j * Math.PI) / 4;
    for (const i of [-1, 1])
      ball(patch, 0xb96a53, j * 0.129, i * 0.023, 0.028, 0.01, 0.01, 0.01);
  }
}
