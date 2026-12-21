import type { PomodoroMode } from "../components/Timer/Timer";

// Estado do cronômetro guardado no aparelho: permite retomar o ciclo ao reabrir o app
// e registrar o que terminou enquanto o app estava fechado.
const KEY = "pomodoro:timer";

export type SavedTimer = {
    mode: PomodoroMode;
    cycle: number;
    endsAt: number | null; // instante final se estava rodando
    remainingMs: number;
    todoId: string | null;
};

const MODES: PomodoroMode[] = ["pomodoro", "short", "long"];

export function loadTimerState(): SavedTimer | null {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return null;
        const s = JSON.parse(raw) as Partial<SavedTimer>;
        if (!s.mode || !MODES.includes(s.mode)) return null;
        return {
            mode: s.mode,
            cycle: Number.isInteger(s.cycle) && (s.cycle as number) >= 0 ? (s.cycle as number) : 0,
            endsAt: typeof s.endsAt === "number" && Number.isFinite(s.endsAt) ? s.endsAt : null,
            remainingMs: typeof s.remainingMs === "number" && s.remainingMs >= 0 ? s.remainingMs : 0,
            todoId: typeof s.todoId === "string" ? s.todoId : null,
        };
    } catch {
        return null;
    }
}

export function saveTimerState(state: SavedTimer) {
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
        /* sem espaço: o timer segue funcionando, só não retoma ao reabrir */
    }
}

export function clearTimerState() {
    localStorage.removeItem(KEY);
}
