export function band(parent, { group, line, young }, color, r) {
  const g = group(parent);
  g.position.set(0, young ? 0.124 : 0.126, -0.168);
  const pts = Array.from({ length: 21 }, (_, i) => {
    const a = (i - 10) * 0.128;
    return [Math.sin(a) * (young ? 0.94 : 1.07), Math.cos(a) - 1, 0];
  });
  line(g, color, r, ...pts);
  return g;
}
export default function antenna(parent, kit) {
  const g = band(parent, kit, 0x5e669c, 0.057);
  const { line, ball, group } = kit;
  for (const s of [-1, 1]) {
    const rod = group(g);
    rod.position.set(s * 0.56, -0.157, 0);
    line(
      rod,
      0x417864,
      0.044,
      [0, 0, 0],
      [s * 0.078, 0.306, 0],
      [s * 0.254, 0.543, 0]
    );
    ball(rod, 0x75df49, s * 0.254, 0.543, 0, 0.162, 0.164, 0.158, 0.22);
    ball(rod, 0xc9ff7b, s * 0.254, 0.579, 0.065, 0.128, 0.117, 0.105);
    ball(rod, 0xfffee9, s * 0.254 - 0.041, 0.619, 0.157, 0.038, 0.038, 0.023);
    kit.animate?.((t) => {
      rod.rotation.z = 0.106 * Math.sin(3 * t + s * 0.52);
    });
  }
}
