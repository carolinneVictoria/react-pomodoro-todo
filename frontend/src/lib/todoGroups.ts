import type { Todo } from "../contexts/types";
import { ymd } from "./recurrence";

export type TodoSection = { title: string; todos: Todo[]; collapsed?: boolean };

const dayOf = (iso: string) => ymd(new Date(iso));

export const completedDay = (todo: Todo) => dayOf(todo.completedAt ?? todo.updatedAt);

export function pendingSections(todos: Todo[], now = new Date()): TodoSection[] {
    const today = ymd(now);
    const overdue: Todo[] = [], current: Todo[] = [], earlier: Todo[] = [], upcoming: Todo[] = [];
    for (const t of todos) {
        if (t.dueDate && t.dueDate < today) overdue.push(t);
        else if (t.dueDate && t.dueDate > today) upcoming.push(t);
        else if (t.dueDate === today || dayOf(t.createdAt) === today) current.push(t);
        else earlier.push(t);
    }
    upcoming.sort((a, b) => a.dueDate!.localeCompare(b.dueDate!));
    return [
        { title: "Atrasadas", todos: overdue },
        { title: "Hoje", todos: current },
        { title: "Anteriores", todos: earlier },
        { title: "Próximas", todos: upcoming },
    ].filter((s) => s.todos.length > 0);
}

export function completedSections(todos: Todo[], now = new Date()): TodoSection[] {
    const today = ymd(now);
    const day = new Date(now);
    day.setDate(day.getDate() - 1);
    const yesterday = ymd(day);
    day.setTime(now.getTime());
    day.setDate(day.getDate() - ((day.getDay() + 6) % 7)); // segunda-feira desta semana
    const weekStart = ymd(day);

    const done: Todo[] = [], last: Todo[] = [], week: Todo[] = [], older: Todo[] = [];
    const when = (t: Todo) => Date.parse(t.completedAt ?? t.updatedAt);
    for (const t of [...todos].sort((a, b) => when(b) - when(a))) {
        const d = completedDay(t);
        if (d >= today) done.push(t);
        else if (d === yesterday) last.push(t);
        else if (d >= weekStart) week.push(t);
        else older.push(t);
    }
    return [
        { title: "Hoje", todos: done },
        { title: "Ontem", todos: last },
        { title: "Esta semana", todos: week },
        { title: "Mais antigas", todos: older, collapsed: true },
    ].filter((s) => s.todos.length > 0);
}
