export type PomodoroMode = "pomodoro" | "short" | "long";

export type ModeConfig = {
    label: string;
    minutes: number;
}

export const POMODORO_MODES: Record<PomodoroMode, ModeConfig> = {
    pomodoro: { label: "Pomodoro", minutes: 25 },
    short: { label: "Descanso Curto", minutes: 5 },
    long: { label: "Descanso Longo", minutes: 15 },
}

export type Durations = Record<PomodoroMode, number>;

export const DEFAULT_DURATIONS: Durations = {
    pomodoro: POMODORO_MODES.pomodoro.minutes,
    short: POMODORO_MODES.short.minutes,
    long: POMODORO_MODES.long.minutes,
};

export function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
