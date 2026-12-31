import * as T from "three";
export default function glasses(face, { line, mesh, young, dark }) {
  for (const s of [-1, 1]) {
    mesh(
      face,
      new T.TorusGeometry(0.222, 0.021, 10, 48),
      dark,
      s * 0.355,
      0.064,
      1.027,
    ).rotation.y = s * (young ? 0.13 : 0.24);
    line(
      face,
      dark,
      0.018,
      [0.58 * s, 0.058, 0.979],
      [0.659 * s, 0.051, 0.898],
      [0.732 * s, 0.044, 0.703],
    );
  }
  line(
    face,
    dark,
    0.021,
    [-0.135, 0.063, 1.071],
    [0, 0.105, 1.085],
    [0.135, 0.063, 1.071],
  );
}
