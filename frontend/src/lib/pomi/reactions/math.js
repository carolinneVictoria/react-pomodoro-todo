export const ease = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
};
export const pulse = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
