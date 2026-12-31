export default function bow(g, { ball, rose }) {
  for (let s of [-1, 1])
    ball(g, rose, s * 0.205, 0.15, 0.475, 0.223, 0.187, 0.126).rotation.z =
      s * 0.27;
  ball(g, 0xff8393, 0, 0.14, 0.58, 0.113, 0.116, 0.095);
}
