export function frames(parent, { line, young, ball }, oval) {
  const color = oval ? 0xd59232 : 0x894522;
  const point = (x, y) => [x, y, 0.069 - x * x * (young ? 0.526 : 0.451)];
  const y = oval ? -0.079 : 0.009;
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 41 }, (_, i) => {
      const a = (i * Math.PI) / 20;
      return point(
        s * (0.36 + 0.263 * Math.cos(a)),
        y + (oval ? 0.113 : 0.235) * Math.sin(a)
      );
    });
    line(parent, color, oval ? 0.024 : 0.046, ...pts);
    if (!oval)
      line(
        parent,
        0xe59041,
        0.028,
        ...pts.map(([x, y, z]) => [x, y, z + 0.032])
      );
    line(
      parent,
      color,
      0.026,
      point(s * 0.618, y),
      [s * 0.735, y + 0.026, -0.313],
      [s * 0.805, 0.044, young ? -0.672 : -0.575]
    );
    ball(parent, 0xffcf81, s * 0.621, y, -0.087, 0.04, 0.039, 0.034);
  }
  line(
    parent,
    color,
    0.025,
    point(-0.099, y + 0.039),
    point(0, y + 0.085),
    point(0.099, y + 0.039)
  );
}
export default function caramel(parent, kit) {
  frames(parent, kit, false);
}
