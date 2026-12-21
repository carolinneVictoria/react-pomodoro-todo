import type { Recurrence } from "../contexts/types";

export const ymd = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// próxima data (sempre depois de hoje) a partir da data da tarefa
export function nextDueDate(recurrence: Recurrence, dueDate: string | null | undefined, today = new Date()) {
    const todayKey = ymd(today);
    const d = dueDate ? new Date(`${dueDate}T12:00:00`) : new Date(today);
    do {
        d.setDate(d.getDate() + (recurrence === "weekly" ? 7 : 1));
        if (recurrence === "weekdays") while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    } while (ymd(d) <= todayKey);
    return ymd(d);
}
