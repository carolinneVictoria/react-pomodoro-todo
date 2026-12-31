import glasses from "./glasses.js";
export default function sunglasses(face, tools) {
  glasses(face, tools);
  const { ball, young } = tools;
  for (const s of [-1, 1]) {
    ball(
      face,
      0x302540,
      s * 0.355,
      0.082,
      1.021,
      0.23,
      0.23,
      0.043,
      0.089,
    ).rotation.y = s * (young ? 0.13 : 0.24);
  }
}
