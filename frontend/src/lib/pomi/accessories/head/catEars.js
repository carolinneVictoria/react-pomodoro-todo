import { taper } from "../../catEar.js";
export default function catEars(parent, { group, ball, young }) {
  for (const s of [-1, 1]) {
    const ear = group(parent);
    ear.position.set(s * (young ? 0.59 : 0.635), young ? 0.014 : -0.062, 0.029);
    ear.rotation.set(-0.12, s * 0.24, 0);
    taper(ball(ear, 0x372d40, 0, 0, 0, 0.239, 0.358, 0.152), s);
    taper(ball(ear, 0x55465b, 0, 0.008, 0.045, 0.222, 0.339, 0.137), s);
    taper(ball(ear, 0xba6376, 0, 0.015, 0.132, 0.153, 0.229, 0.061), s);
    taper(ball(ear, 0xffa69f, 0, 0.012, 0.151, 0.13, 0.203, 0.05), s);
  }
}
