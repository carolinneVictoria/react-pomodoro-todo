import { createContext } from "react";
import type { ModeConfig, PomodoroMode } from "../components/Timer/Timer";

export type TimerContextType = {
    mode: PomodoroMode;
    modes: Record<PomodoroMode, ModeConfig>;
    isRunning: boolean;
    secondsLeft: number;
    totalSeconds: number;
    formattedTime: string;
    progress: number;
    cycle: number;
    cyclesUntilLong: number;
    changeMode: (mode: PomodoroMode) => void;
    toggle: () => void;
    reset: () => void;
    // tarefa em foco (Pro) e pomodoros concluídos por tarefa
    totalPomodoros: number;
    completedFocuses: number;
    // estágio recém-alcançado (para a comemoração); null = nada a mostrar
    evolvedTo: number | null;
    dismissEvolution: () => void;
    activeTodoId: string | null;
    setActiveTodoId: (id: string | null) => void;
    pomodorosByTodo: Record<string, number>;
};

export const TimerContext = createContext<TimerContextType | null>(null);
