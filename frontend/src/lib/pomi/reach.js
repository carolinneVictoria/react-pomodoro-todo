import { Quaternion, Vector3 } from "three";

// Only the fingertips aim at the prop. The shoulder stays inside the fruit.
// The mitten is centered at -.144 along Y and has a radius of .302.
export function makeReach(young, pot) {
  const origin = new Vector3(),
    direction = new Vector3(),
    pivot = new Vector3();
  const down = new Vector3(0, -1, 0),
    turn = new Quaternion();
  return function reach(arm, side, target, amount) {
    origin.set(
      side * (young ? 0.54 : 0.596),
      pot ? -0.385 : -0.438,
      young ? 0.665 : 0.65,
    );
    direction.subVectors(target, origin);
    const length = direction.length();
    turn.setFromUnitVectors(down, direction.normalize());
    pivot
      .copy(origin)
      .addScaledVector(direction, (length * (0.302 - 0.144)) / 0.604);
    arm.position.lerp(pivot, amount);
    arm.quaternion.slerp(turn, amount);
    arm.scale.y += (length / 0.604 - arm.scale.y) * amount;
    arm.children[0].userData.bakedWeight *= 1 - amount;
  };
}
