import type { Todo } from "../contexts/types";
import type { FocusSession } from "../data";
import { dayKey, minutesByDay, streak } from "./statsCalc";
import { petDisplayName } from "./pet";

export type Reminder = { id: number; at: number; title: string; body: string };

const DAYS_AHEAD = 14;
const TASKS_TIME = "09:00";
const STREAK_TIME = "20:00";
// faixas de id (não colidem com os avisos do cronômetro)
const DAILY_ID = 100;
const STREAK_ID = 200;
const TASKS_ID = 300;

export const REMINDER_IDS = [DAILY_ID, STREAK_ID, TASKS_ID].flatMap((base) =>
    Array.from({ length: DAYS_AHEAD }, (_, i) => base + i),
);

type Input = {
    dailyReminderTime: string; // "" = desligado
    taskReminders: boolean;
    streakAlerts: boolean;
    dailyGoalMinutes: number; // 0 = sem meta
    petName: string;
    todos: Todo[];
    sessions: FocusSession[];
};

export function planReminders(input: Input, now = new Date()): Reminder[] {
    const name = petDisplayName(input.petName);
    const byDay = minutesByDay(input.sessions);
    const minutes = byDay.get(dayKey(now)) ?? 0;
    const reminders: Reminder[] = [];

    const dateAt = (offset: number, time: string) => {
        const [h, m] = time.split(":").map(Number);
        const d = new Date(now);
        d.setDate(d.getDate() + offset);
        d.setHours(h, m, 0, 0);
        return d;
    };
    const add = (id: number, date: Date, title: string, body: string) => {
        if (date > now) reminders.push({ id, at: date.getTime(), title, body });
    };

    for (let i = 0; i < DAYS_AHEAD; i++) {
        // quem já focou hoje não precisa do lembrete de hoje
        if (input.dailyReminderTime && !(i === 0 && minutes > 0)) {
            add(DAILY_ID + i, dateAt(i, input.dailyReminderTime), "Hora de focar 🍅", `${name} está esperando por você.`);
        }
        if (input.taskReminders) {
            const date = dateAt(i, TASKS_TIME);
            const due = input.todos.filter((t) => !t.completed && !t.deletedAt && t.dueDate === dayKey(date));
            if (due.length) {
                add(TASKS_ID + i, date, due.length === 1 ? "Tarefa para hoje 📝" : `${due.length} tarefas para hoje 📝`,
                    due.map((t) => t.description).join(", ").slice(0, 120));
            }
        }
    }

    if (input.streakAlerts) {
        const days = streak(byDay, now);
        const missing = Math.ceil(input.dailyGoalMinutes - minutes);
        if (minutes === 0 && days > 0) {
            add(STREAK_ID, dateAt(0, STREAK_TIME), "Sua sequência está em risco 🔥", `Foque hoje para manter seus ${days} dia(s) seguidos.`);
        } else if (missing > 0) {
            add(STREAK_ID, dateAt(0, STREAK_TIME), "Meta diária 🎯", `Faltam ${missing} min para bater sua meta de hoje.`);
        }
        if (minutes > 0) {
            add(STREAK_ID + 1, dateAt(1, STREAK_TIME), "Sua sequência está em risco 🔥", `Foque hoje para manter seus ${days} dia(s) seguidos.`);
        }
    }

    return reminders;
}
