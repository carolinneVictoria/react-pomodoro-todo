import { useEffect, useState } from "react";
import styles from "./stats.module.css";
import { sessionRepository, type FocusSession } from "../../data";
import { useTodo } from "../../hooks/useTodo";

const dayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

// recarrega as sessões sempre que a tela volta a ficar ativa
export const Stats = ({ active }: { active: boolean }) => {
    const { todos } = useTodo();
    const [sessions, setSessions] = useState<FocusSession[]>([]);

    useEffect(() => {
        if (!active) return;
        let alive = true;
        sessionRepository.list().then((list) => {
            if (alive) setSessions(list);
        });
        return () => {
            alive = false;
        };
    }, [active]);

    const minutesByDay = new Map<string, number>();
    for (const s of sessions) {
        const key = dayKey(new Date(s.startedAt));
        minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + s.durationS / 60);
    }

    const today = new Date();
    const week = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - (6 - i));
        return { label: WEEKDAYS[d.getDay()], minutes: Math.round(minutesByDay.get(dayKey(d)) ?? 0) };
    });
    const max = Math.max(1, ...week.map((d) => d.minutes));
    const weekTotal = week.reduce((sum, d) => sum + d.minutes, 0);
    const todayMinutes = week[6].minutes;

    // sequência: dias consecutivos com foco, contando a partir de hoje (ou de ontem)
    let streak = 0;
    const cursor = new Date(today);
    if (!minutesByDay.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    while (minutesByDay.has(dayKey(cursor))) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }

    const completed = todos.filter((t) => t.completed).length;

    return (
        <div className={styles.stats}>
            <h2>📊 Estatísticas</h2>

            <div className={styles.tiles}>
                <div className={styles.tile}><strong>{todayMinutes}</strong><span>min hoje</span></div>
                <div className={styles.tile}><strong>{weekTotal}</strong><span>min na semana</span></div>
                <div className={styles.tile}><strong>{streak}</strong><span>dias seguidos</span></div>
                <div className={styles.tile}><strong>{completed}</strong><span>tarefas feitas</span></div>
            </div>

            <h3>Últimos 7 dias</h3>
            <div className={styles.chart} role="img" aria-label={`Minutos de foco nos últimos 7 dias: ${week.map((d) => d.minutes).join(", ")}`}>
                {week.map((d, i) => (
                    <div key={i} className={styles.col}>
                        <span className={styles.value}>{d.minutes || ""}</span>
                        <div className={styles.bar} style={{ height: `${(d.minutes / max) * 100}%` }} />
                        <span className={styles.day}>{d.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
