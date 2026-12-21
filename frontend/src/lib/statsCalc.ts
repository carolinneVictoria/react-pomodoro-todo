import type { FocusSession } from "../data";

export type Period = 7 | 30 | 90 | 365;
export type Bar = { label: string; minutes: number };

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const dayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, n: number) => {
    const c = new Date(d);
    c.setDate(c.getDate() + n);
    return c;
};

export function minutesByDay(sessions: FocusSession[]) {
    const map = new Map<string, number>();
    for (const s of sessions) {
        const key = dayKey(new Date(s.startedAt));
        map.set(key, (map.get(key) ?? 0) + s.durationS / 60);
    }
    return map;
}

// dias consecutivos com foco, contando a partir de hoje (ou de ontem)
export function streak(byDay: Map<string, number>, today = new Date()) {
    let n = 0;
    let cursor = new Date(today);
    if (!byDay.has(dayKey(cursor))) cursor = addDays(cursor, -1);
    while (byDay.has(dayKey(cursor))) {
        n += 1;
        cursor = addDays(cursor, -1);
    }
    return n;
}

// Barras do período: 7/30 dias = por dia; 90 = por semana (13); 365 = por mês (12)
export function buildBars(byDay: Map<string, number>, period: Period, today = new Date()): Bar[] {
    // 90 dias = 13 semanas completas (91 dias)
    const len = period === 90 ? 91 : period;
    const daily = Array.from({ length: len }, (_, i) => {
        const d = addDays(today, -(len - 1 - i));
        return { date: d, minutes: byDay.get(dayKey(d)) ?? 0 };
    });
    if (period === 7) return daily.map((d) => ({ label: WEEKDAYS[d.date.getDay()], minutes: Math.round(d.minutes) }));
    if (period === 30) {
        return daily.map((d, i) => ({ label: i % 5 === 4 || i === 0 ? String(d.date.getDate()) : "", minutes: Math.round(d.minutes) }));
    }
    if (period === 90) {
        const weeks = Array.from({ length: 13 }, (_, w) => daily.slice(w * 7, w * 7 + 7));
        return weeks.map((w, i) => ({
            label: i % 3 === 0 && w[0] ? `${w[0].date.getDate()}/${w[0].date.getMonth() + 1}` : "",
            minutes: Math.round(w.reduce((s, d) => s + d.minutes, 0)),
        }));
    }
    const months = Array.from({ length: 12 }, (_, i) => {
        const ref = new Date(today.getFullYear(), today.getMonth() - (11 - i), 1);
        let sum = 0;
        for (const d of daily) if (d.date.getFullYear() === ref.getFullYear() && d.date.getMonth() === ref.getMonth()) sum += d.minutes;
        return { label: MONTHS[ref.getMonth()], minutes: Math.round(sum) };
    });
    return months;
}

export function periodSummary(byDay: Map<string, number>, period: Period, today = new Date()) {
    let total = 0;
    let best = { key: "", minutes: 0 };
    for (let i = 0; i < period; i++) {
        const key = dayKey(addDays(today, -i));
        const m = byDay.get(key) ?? 0;
        total += m;
        if (m > best.minutes) best = { key, minutes: m };
    }
    return {
        total: Math.round(total),
        avg: Math.round(total / period),
        bestMinutes: Math.round(best.minutes),
        bestDate: best.key ? new Date(`${best.key}T12:00:00`) : null,
    };
}

// minutos por [dia da semana][hora], últimos `days` dias
export function heatmap(sessions: FocusSession[], days: number, today = new Date()) {
    const grid = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
    const from = addDays(today, -(days - 1));
    from.setHours(0, 0, 0, 0);
    for (const s of sessions) {
        const d = new Date(s.startedAt);
        if (d < from) continue;
        grid[d.getDay()][d.getHours()] += s.durationS / 60;
    }
    return grid;
}

// minutos de foco por tarefa nos últimos `days` dias (maiores primeiro)
export function focusByTodo(sessions: FocusSession[], days: number, today = new Date()) {
    const from = addDays(today, -(days - 1));
    from.setHours(0, 0, 0, 0);
    const map = new Map<string, number>();
    for (const s of sessions) {
        if (!s.todoId || new Date(s.startedAt) < from) continue;
        map.set(s.todoId, (map.get(s.todoId) ?? 0) + s.durationS / 60);
    }
    return [...map.entries()].map(([todoId, minutes]) => ({ todoId, minutes: Math.round(minutes) })).sort((a, b) => b.minutes - a.minutes);
}
