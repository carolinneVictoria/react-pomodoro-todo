export default function star(g, { group, young, star }) {
  const hat = group(g);
  hat.position.y = young ? 0.69 : 0.84;
  star(hat, 0.52, -0.2, 0.817, 0.24).rotation.z = -0.29;
  star(hat, 0.29, -0.1, 0.86, 0.118, 0xffed96);
}
