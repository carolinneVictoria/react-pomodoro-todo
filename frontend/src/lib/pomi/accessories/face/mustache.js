export default function mustache(face, { ball, dark }) {
  for (const s of [-1, 1]) {
    ball(face, dark, s * 0.118, -0.056, 1.053, 0.153, 0.062, 0.06).rotation.z =
      -s * 0.28;
  }
}
