import type { Fits } from "./accessories/fit";
export type PomiState = 'idle' | 'focus' | 'shortBreak' | 'longBreak' | 'sleep' | 'sad' | 'hungry' | 'bored';

export type PomiAppearance = { companion?: import("./companions/catalog").Companion; lashes?: boolean; fits?: Fits; yaw?: number; stride?: "walk" | "stroll" | "cross" | ""; walk?: number; phase?: number; travel?: number; environment?: string; head: number; face: number; color: number; expression: number; scene: number; stage: number };

export function createPet(
    host: HTMLElement,
    options?: { onPat?: () => void; onBusyChange?: (busy: boolean) => void; muted?: boolean; still?: boolean; friendOnly?: boolean; size?: number; appearance?: Partial<PomiAppearance> },
): {
    setState(state: PomiState): void;
    customize(data: Partial<PomiAppearance>, options?: { feedback?: boolean }): void;
    setLonely(value: boolean): void;
    setMuted(muted: boolean): void;
    react(name: string): boolean;
    pat(): boolean;
    eat(): boolean;
    play(): boolean;
    wake(): void;
    celebrate(): boolean;
    destroy(): void;
};
