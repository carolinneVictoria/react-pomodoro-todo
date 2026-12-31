export default function stitches(parent, { line, ball, young }) {
  const c = 0x512637;
  const point = (x, dy = 0) => [
    x,
    -0.087 + 1.03 * x * x + dy,
    (young ? -0.038 : -0.056) - 0.48 * x * x,
  ];
  line(
    parent,
    c,
    0.018,
    ...Array.from({ length: 15 }, (_, i) => point(0.04 * (i - 7)))
  );
  for (const s of [-1, 1]) {
    ball(parent, c, ...point(s * 0.28), 0.02, 0.02, 0.018);
    for (const t of [0.097, 0.21]) {
      const x = s * t;
      const ends = [point(x + s * 0.021, -0.045), point(x - s * 0.021, 0.045)];
      line(parent, c, 0.014, ends[0], point(x), ends[1]);
      for (const pt of ends) ball(parent, c, ...pt, 0.014, 0.014, 0.014);
    }
  }
}
