export type PomiState = 'idle' | 'focus' | 'shortBreak' | 'longBreak' | 'sleep';

export type PomiAppearance = { head: number; face: number; color: number; expression: number; scene: number; stage: number };

export function createPet(
    host: HTMLElement,
    options?: { muted?: boolean; still?: boolean; size?: number; appearance?: Partial<PomiAppearance> },
): {
    setState(state: PomiState): void;
    customize(data: Partial<PomiAppearance>, options?: { feedback?: boolean }): void;
    setMuted(muted: boolean): void;
    pat(): void;
    wake(): void;
    celebrate(): void;
    destroy(): void;
};
