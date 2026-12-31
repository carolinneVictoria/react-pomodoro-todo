export function sadness(amount) {
  return {
    pitch: amount * 0.091,
    leaves: -0.012 * amount,
    arm: -amount * 0.065,
    frown: !!amount,
  };
}
