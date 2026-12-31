import savedFits from "./fits.json" with { type: "json" };
export type Slot = "head" | "face";
export type Fit = Partial<
  Record<"x" | "y" | "z" | "scale" | "rx" | "ry" | "rz" | "shine", number>
> & { color?: string };
export type Fits = Record<string, Fit>;
export const defaults: Fits = savedFits;
export function resolveFit(fits: Fits, slot: Slot, id: string, stage: number) {
  const key = slot + "." + id;
  return { ...fits[key], ...fits[key + "." + stage] };
}
