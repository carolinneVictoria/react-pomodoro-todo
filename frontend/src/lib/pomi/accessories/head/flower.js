export default function flower(g, { ball }) {
  function petals(g, x, y, z) {
    for (let i = 0; i < 5; i++) {
      let a = i * 1.257;
      ball(
        g,
        0xffdb42,
        x + 0.138 * Math.cos(a),
        y + 0.138 * Math.sin(a),
        z,
        0.096,
        0.096,
        0.052,
      );
    }
    ball(g, 0xff9130, x, y, z + 0.012, 0.094, 0.094, 0.108);
  }
  petals(g, 0, 0, 0);
}
