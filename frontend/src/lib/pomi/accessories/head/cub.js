export default function cub(parent, { group, ball, young }) {
  for (const s of [-1, 1]) {
    const ear = group(parent);
    ear.position.set(
      s * (young ? 0.604 : 0.643),
      young ? 0.009 : -0.081,
      0.029
    );
    ear.rotation.set(-0.12, s * 0.25, -s * 0.46);
    ball(ear, 0xa15b36, 0, 0, 0, 0.294, 0.302, 0.171);
    ball(ear, 0xd78a50, 0, 0.015, 0.044, 0.275, 0.276, 0.151);
    ball(ear, 0x8b4733, 0, 0.015, 0.139, 0.188, 0.186, 0.064);
    ball(ear, 0xffb093, 0, 0.005, 0.157, 0.157, 0.15, 0.048);
  }
}
