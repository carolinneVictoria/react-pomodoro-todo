export default function starframes(parent, { ball, line, young }) {
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 51 }, (_, i) => {
      const a = (i * Math.PI) / 25,
        r = 0.226 + 0.052 * Math.cos(5 * a);
      const x = s * (0.36 + r * Math.sin(a));
      return [x, r * Math.cos(a), 0.062 - x * x * (young ? 0.51 : 0.44)];
    });
    line(parent, 0xe48c27, 0.036, ...pts);
    line(parent, 0xffda5c, 0.023, ...pts.map(([x, y, z]) => [x, y, z + 0.019]));
    line(
      parent,
      0xba6428,
      0.024,
      [s * 0.579, 0.07, -0.09],
      [s * 0.695, 0.074, -0.19],
      [s * 0.773, 0.094, young ? -0.498 : -0.416]
    );
    ball(parent, 0xfff6cb, s * 0.577, 0.078, -0.07, 0.035, 0.034, 0.031);
  }
  line(
    parent,
    0xffcd45,
    0.024,
    [-0.176, 0.013, 0.043],
    [0, 0.063, 0.062],
    [0.176, 0.013, 0.043]
  );
}
