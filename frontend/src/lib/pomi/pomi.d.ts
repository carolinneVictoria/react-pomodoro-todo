export type PomiState = 'idle' | 'focus' | 'shortBreak' | 'longBreak' | 'sleep' | 'sad' | 'hungry' | 'bored';

// gesto de cuidado; key muda a cada clique
export type PomiGesture = { name: 'eat' | 'play' | 'pat'; key: number };

export type PomiAppearance = { environment?: string; head: number; face: number; color: number; expression: number; scene: number; stage: number };

export function createPet(
    host: HTMLElement,
    options?: { onBusyChange?: (busy: boolean) => void; muted?: boolean; still?: boolean; size?: number; appearance?: Partial<PomiAppearance> },
): {
    setState(state: PomiState): void;
    customize(data: Partial<PomiAppearance>, options?: { feedback?: boolean }): void;
    setMuted(muted: boolean): void;
    react(name: string): boolean;
    pat(): void;
    eat(): void;
    play(): void;
    wake(): void;
    celebrate(): void;
    destroy(): void;
};
