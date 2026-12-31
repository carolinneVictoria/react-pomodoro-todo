export default function lolly(parent, { group, ball, line, young }) {
  const candy = group(parent);
  candy.position.set(0.195, -0.059, young ? -0.038 : -0.058);
  candy.rotation.set(0.085, 0.19, 0.48);
  line(candy, 0xffedd1, 0.024, [0, -0.113, 0], [0, -0.249, 0], [0, -0.392, 0]);
  ball(candy, 0xffedd1, 0, -0.392, 0, 0.024, 0.024, 0.024);
  ball(candy, 0xff617f, 0, 0, 0, 0.17, 0.17, 0.071, 0.2);
  const coil = Array.from({ length: 45 }, (_, i) => {
    const a = i * 0.336,
      r = 0.009 + 0.0032 * i;
    return [
      r * Math.cos(a),
      r * Math.sin(a),
      0.07 * Math.sqrt(1 - (r / 0.17) ** 2),
    ];
  });
  line(candy, 0xffedb5, 0.018, ...coil);
  ball(candy, 0xffedb5, ...coil[0], 0.018, 0.018, 0.018);
  for (const s of [-1, 1])
    ball(
      candy,
      0x39aaab,
      s * 0.056,
      -0.195,
      0.008,
      0.069,
      0.037,
      0.035
    ).rotation.z = -s * 0.26;
  ball(candy, 0x81e1bf, 0, -0.195, 0.036, 0.032, 0.033, 0.029);
}
