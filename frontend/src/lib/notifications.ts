import type { PomodoroMode } from "../components/Timer/Timer";
import { petDisplayName } from "./pet";

// Tempo ocioso depois do fim de uma fase até o convite para continuar
export const INVITE_DELAY_MS = 10 * 60 * 1000;

type Message = { title: string; body: string };

// Notificação do instante em que a fase `mode` termina ("o tempo acabou")
export function endMessage(mode: PomodoroMode, petName: string): Message {
    const name = petDisplayName(petName);
    if (mode === "pomodoro") {
        return { title: "Pomodoro concluído! 🍅", body: `${name} está orgulhoso de você. Hora de descansar um pouquinho.` };
    }
    if (mode === "short") {
        return { title: "O descanso acabou", body: "Pronto para um novo pomodoro?" };
    }
    return { title: "O descanso longo acabou", body: "Vamos começar um novo ciclo de pomodoros?" };
}

// Convite enviado se, depois do fim da fase, você não iniciar a próxima
export function inviteMessage(mode: PomodoroMode, petName: string): Message {
    const name = petDisplayName(petName);
    if (mode === "pomodoro") {
        return { title: "Que tal uma pausa?", body: `${name} está esperando você descansar um pouquinho. 🌱` };
    }
    return { title: "Bora focar? 🍅", body: `${name} está esperando para começar um novo pomodoro.` };
}
