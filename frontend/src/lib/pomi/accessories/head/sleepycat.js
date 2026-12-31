export default function sleepycat(parent, { ball, group, line, young }) {
  const g = group(parent);
  g.position.set(0, young ? 0.189 : 0.078, 0.266);
  g.rotation.z = -0.04;
  const fur = 0xf3a45d,
    ink = 0x773c32;
  ball(g, fur, 0.097, 0.056, 0, 0.462, 0.227, 0.263);
  for (let i = 0; i < 3; i++)
    ball(
      g,
      0xc97339,
      0.121 + i * 0.102,
      0.219 - i * 0.026,
      0.086,
      0.03,
      0.053,
      0.143
    ).rotation.x = 0.46;
  const head = group(g);
  head.position.set(-0.249, 0.045, 0.098);
  head.rotation.z = 0.09;
  for (const s of [-1, 1]) {
    ball(head, fur, s * 0.18, 0.15, 0, 0.097, 0.155, 0.082).rotation.z =
      s * 0.41;
    ball(
      head,
      0xfa9292,
      s * 0.19,
      0.178,
      0.054,
      0.056,
      0.085,
      0.032
    ).rotation.z = s * 0.41;
  }
  ball(head, fur, 0, 0, 0, 0.278, 0.219, 0.224);
  ball(head, 0xffedc6, 0, -0.059, 0.193, 0.137, 0.091, 0.042);
  ball(head, ink, 0, -0.029, 0.232, 0.033, 0.022, 0.014);
  for (const s of [-1, 1]) {
    line(
      head,
      ink,
      0.012,
      [s * 0.06, 0.021, 0.218],
      [s * 0.106, -0.003, 0.211],
      [s * 0.155, 0.017, 0.184]
    );
    ball(g, 0xffedc6, -0.196 + s * 0.115, -0.109, 0.273, 0.08, 0.065, 0.077);
  }
  line(
    g,
    0xdd843b,
    0.069,
    [0.46, 0.069, 0.025],
    [0.432, -0.035, 0.205],
    [0.277, -0.059, 0.28],
    [0.136, -0.03, 0.294]
  );
  ball(g, 0xffedc6, 0.123, -0.029, 0.296, 0.079, 0.069, 0.069);
}
