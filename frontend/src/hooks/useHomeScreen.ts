import type { PomodoroMode } from "../components/Timer/Timer";
import { useTimer } from "./useTimer";
import { useTodo } from "./useTodo";
import { useSettings } from "./useSettings";
import { usePetLook } from "./usePetLook";
import { useDiscardGuard } from "./useDiscardGuard";
import { usePetActions } from "./usePetActions";
import { hapticTap } from "../lib/native";
import { petDisplayName, stageIndex } from "../lib/pet";

const POMI_STATE = { pomodoro: "focus", short: "shortBreak", long: "longBreak" } as const;

export function useHomeScreen() {
    const timer = useTimer();
    const { guard, dialog } = useDiscardGuard();
    const { todos } = useTodo();
    const { petName, vibration } = useSettings();
    const { look } = usePetLook();
    const actions = usePetActions();
    const { care } = actions;
    const focusTodo = todos.find((t) => t.id === timer.activeTodoId);
    const started = timer.secondsLeft < timer.totalSeconds;
    // sem cenário escolhido, a tela de início usa o jardim
    const scene = look.scene === "none" ? "garden" : look.scene;

    const changeMode = (mode: PomodoroMode) => {
        if (mode !== timer.mode) guard(() => timer.changeMode(mode));
    };

    return {
        ...actions,
        timer,
        look,
        scene,
        focusTodo,
        dialog,
        petAway: care.away,
        awayMessage: care.awayMessage,
        speech: care.speech,
        changeMode,
        reset: () => guard(timer.reset),
        startLabel: timer.isRunning ? "Pausar" : started ? "Continuar" : "Iniciar",
        petState: timer.isRunning ? POMI_STATE[timer.mode] : care.mood,
        petStage: stageIndex(timer.totalPomodoros),
        petLabel: `Fazer carinho em ${petDisplayName(petName)}`,
        onPet: () => { if (vibration) hapticTap(); },
    };
}
