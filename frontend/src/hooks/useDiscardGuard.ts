import { useState } from "react";
import { useTimer } from "./useTimer";

// Pede confirmação antes de uma ação que descartaria um foco já começado
export function useDiscardGuard() {
    const { mode, secondsLeft, totalSeconds } = useTimer();
    const inProgress = mode === "pomodoro" && secondsLeft > 0 && secondsLeft < totalSeconds;
    const [pending, setPending] = useState<(() => void) | null>(null);
    // a fase terminou com o diálogo aberto: não há mais o que descartar
    if (pending && !inProgress) setPending(null);

    return {
        guard: (action: () => void) => {
            if (inProgress) setPending(() => action);
            else action();
        },
        dialog: {
            isOpen: pending !== null,
            onCancel: () => setPending(null),
            onConfirm: () => {
                pending?.();
                setPending(null);
            },
        },
    };
}
