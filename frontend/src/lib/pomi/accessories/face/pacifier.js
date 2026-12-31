import { TorusGeometry } from "three";
export default function pacifier(parent, { ball, mesh, young }) {
  const z = young ? -0.038 : -0.057;
  for (const s of [-1, 1]) {
    const wing = ball(parent, 0x4ccbbb, s * 0.084, 0, z, 0.123, 0.12, 0.049);
    wing.rotation.z = -s * 0.25;
    ball(parent, 0x228983, s * 0.142, 0.013, z + 0.044, 0.021, 0.021, 0.006);
  }
  mesh(
    parent,
    new TorusGeometry(0.098, 0.025, 10, 32),
    0xffe6ae,
    0,
    -0.095,
    z + 0.106
  ).rotation.x = -0.28;
  ball(parent, 0xffae55, 0, 0.014, z + 0.07, 0.094, 0.094, 0.052);
  ball(parent, 0xffdc79, 0, 0.017, z + 0.08, 0.084, 0.084, 0.055);
  ball(parent, 0xfff4d0, -0.024, 0.044, z + 0.131, 0.018, 0.012, 0.006);
}
