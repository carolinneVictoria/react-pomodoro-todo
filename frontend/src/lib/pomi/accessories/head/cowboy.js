export default function cowboy(g, { ball, group, young, star }) {
  const hat = group(g);
  hat.position.y = young ? 0.69 : 0.84;
  hat.position.set(0, young ? 0.596 : 0.757, -0.025);
  hat.rotation.set(-0.036, 0, -0.047);
  const brim = ball(hat, 0xc5773c, 0, 0, 0, 1.06, 0.091, 0.944);
  const p = brim.geometry.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setY(i, p.getY(i) + 1.85 * p.getX(i) ** 4);
  brim.geometry.computeVertexNormals();
  ball(hat, 0xb96233, 0, 0.17, 0, 0.64, 0.32, 0.57);
  ball(hat, 0x763736, 0, 0.116, 0, 0.667, 0.112, 0.6);
  star(hat, 0, 0.177, 0.644, 0.139);
}
