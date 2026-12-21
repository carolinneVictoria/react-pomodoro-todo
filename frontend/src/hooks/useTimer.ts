import { useContext } from "react";
import { TimerContext } from "../contexts/TimerContext";

export function useTimer() {
    const context = useContext(TimerContext);

    if (!context) {
        throw new Error("useTimer deve ser usado dentro de TimerProvider");
    }

    return context;
}
