// All animal faces share the same mouth anchor and front surface.
// Whiskers start inside the two pads and curve back toward the cheeks.
const styles = {
  muzzle: { fur: 0xffdea9, ink: 0x562c26, nose: 0x562c26 },
  kitty: { fur: 0xffefd9, ink: 0x723336, nose: 0xf27589, whiskers: true },
  blackcat: { fur: 0xafa3c0, ink: 0x291d32, nose: 0x20182c, whiskers: true },
  fox: { fur: 0xffefd3, ink: 0x522d30, nose: 0x4b2b31 },
};
export const hasMuzzle = (id) => Object.hasOwn(styles, id);

export function animalMuzzle(parent, { ball, line, young }, id) {
  const { fur, ink, nose, whiskers } = styles[id];
  const z = young ? -0.054 : -0.074;
  if (id === "muzzle") {
    ball(parent, fur, 0, -0.008, z, 0.215, 0.151, 0.105);
  } else {
    for (const s of [-1, 1]) {
      const fox = id === "fox";
      ball(
        parent,
        fur,
        s * 0.094,
        -0.012,
        z,
        fox ? 0.17 : 0.15,
        fox ? 0.106 : 0.129,
        0.108
      ).rotation.z = s * (fox ? 0.37 : 0.06);
      if (whiskers) {
        for (const j of [-1, 1]) {
          const tip = [
            s * 0.509,
            -0.052 + j * 0.088,
            z - (young ? 0.081 : 0.06),
          ];
          line(
            parent,
            ink,
            0.012,
            [s * 0.163, -0.021 + j * 0.023, z + 0.094],
            [s * 0.332, -0.038 + j * 0.051, z + 0.04],
            tip
          );
          ball(parent, ink, ...tip, 0.012, 0.012, 0.012);
        }
      } else {
        for (const x of [0.139, 0.185])
          ball(parent, 0xaf603d, s * x, 0.01, z + 0.1, 0.014, 0.014, 0.012);
      }
    }
  }
  const button = ball(
    parent,
    nose,
    0,
    0.04,
    z + 0.106,
    0.077,
    0.05,
    0.036,
    0.15
  );
  if (whiskers) {
    const p = button.geometry.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setX(i, p.getX(i) * (0.91 + 0.45 * p.getY(i)));
    button.geometry.computeVertexNormals();
  }
  ball(parent, 0xffedcb, -0.021, 0.055, z + 0.138, 0.015, 0.009, 0.005);
  for (const s of [-1, 1]) {
    const end = [s * 0.089, -0.025, z + 0.111];
    line(
      parent,
      ink,
      0.011,
      [0, 0.012, z + 0.11],
      [0, -0.02, z + 0.11],
      [s * 0.046, -0.052, z + 0.11],
      end
    );
    ball(parent, ink, ...end, 0.011, 0.011, 0.011);
  }
}
