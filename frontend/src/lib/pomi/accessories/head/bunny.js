export default function bunny(g, { ball, group, young }) {
  const hat = group(g);
  hat.position.y = young ? 0.69 : 0.84;
  for (const s of [-1, 1]) {
    const ear = group(hat);
    ear.position.set(s * 0.38, -0.13, -0.13);
    ear.rotation.z = -s * 0.39;
    ball(ear, 0xfff1db, 0, 0.29, 0, 0.18, 0.465, 0.136);
    ball(ear, 0xff99a3, 0, 0.33, 0.094, 0.104, 0.315, 0.052);
  }
}
