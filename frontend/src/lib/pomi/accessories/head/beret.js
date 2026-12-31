export default function beret(g, { ball, group, young }) {
  const hat = group(g);
  hat.position.y = young ? 0.69 : 0.84;
  hat.rotation.z = 0.18;
  ball(hat, 0x8d254f, 0, 0, 0, 0.68, 0.115, 0.66);
  ball(hat, 0xd93d69, -0.064, 0.154, 0, 0.802, 0.254, 0.76);
  ball(hat, 0xb22753, -0.12, 0.41, 0, 0.092, 0.075, 0.078);
  ball(hat, 0xffbf54, 0.47, 0.104, 0.57, 0.078, 0.078, 0.06);
}
