type Reaction = {
  label: string;
  mode: "state" | "action" | "expression" | "care";
  duration: number | null;
  module: object;
};
export const reactions: Readonly<Record<string, Reaction>>;
export function duration(id: string): number;
