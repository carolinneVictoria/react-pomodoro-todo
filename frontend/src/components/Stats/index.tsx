import { PomyoIcon } from "../Icons/PomyoIcon";
import { useEffect, useState } from "react";
import styles from "./stats.module.css";
import { sessionRepository, type FocusSession } from "../../data";
import { useTodo } from "../../hooks/useTodo";
import { usePro } from "../../hooks/usePro";
import { useSettings } from "../../hooks/useSettings";
import { exportSessionsCsv } from "../../lib/exportData";
import {
    buildBars, dayKey, focusByTodo, heatmap, minutesByDay, periodSummary, streak, type Period,
} from "../../lib/statsCalc";

const PERIODS: { value: Period; label: string }[] = [
    { value: 7, label: "7 dias" },
    { value: 30, label: "30 dias" },
    { value: 90, label: "90 dias" },
    { value: 365, label: "12 meses" },
];
const WEEKDAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

// recarrega as sessões sempre que a tela volta a ficar ativa
export const Stats = ({ active }: { active: boolean }) => {
    const { todos, allTodos } = useTodo();
    const { isPro, openPaywall } = usePro();
    const { dailyGoalMinutes, update } = useSettings();
    const [sessions, setSessions] = useState<FocusSession[]>([]);
    const [period, setPeriod] = useState<Period>(7);
    const [message, setMessage] = useState("");
    const [goalDraft, setGoalDraft] = useState<string | null>(null);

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

    const byDay = minutesByDay(sessions);
    const today = new Date();
    const todayMinutes = Math.round(byDay.get(dayKey(today)) ?? 0);
    const weekTotal = periodSummary(byDay, 7).total;
    const completed = todos.filter((t) => t.completed).length;

    const effective: Period = isPro ? period : 7;
    const bars = buildBars(byDay, effective);
    const max = Math.max(1, ...bars.map((b) => b.minutes));
    const summary = periodSummary(byDay, effective);
    const grid = heatmap(sessions, Math.min(effective, 90));
    const byTodo = focusByTodo(sessions, effective).slice(0, 5)
        .map((r) => ({ ...r, name: allTodos.find((t) => t.id === r.todoId)?.description ?? "Tarefa removida" }));
    const gridMax = Math.max(1, ...grid.flat());

    const choose = (p: Period) => {
        if (p !== 7 && !isPro) openPaywall();
        else setPeriod(p);
    };

    const goal = dailyGoalMinutes;
    const goalPct = goal > 0 ? Math.min(100, Math.round((todayMinutes / goal) * 100)) : 0;

    const exportCsv = async () => {
        try {
            await exportSessionsCsv();
            setMessage("Arquivo gerado.");
        } catch {
            setMessage("Não foi possível exportar.");
        }
    };

    return (
        <div className={styles.stats}>
            <h2><PomyoIcon name="stats" /> Estatísticas</h2>

            <div className={styles.column}>
            <div className={`${styles.tiles} ${styles.summary}`}>
                <div className={styles.tile}><strong>{todayMinutes}</strong><span>min hoje</span></div>
                <div className={styles.tile}><strong>{weekTotal}</strong><span>min na semana</span></div>
                <div className={styles.tile}><strong>{streak(byDay)}</strong><span>dias seguidos</span></div>
                <div className={styles.tile}><strong>{completed}</strong><span>tarefas feitas</span></div>
            </div>

            <div className={styles.periods} role="tablist" aria-label="Período">
                {PERIODS.map((p) => (
                    <button
                        key={p.value}
                        type="button"
                        role="tab"
                        aria-selected={effective === p.value}
                        className={effective === p.value ? styles.periodActive : ""}
                        onClick={() => choose(p.value)}
                    >
                        {p.label}{p.value !== 7 && !isPro ? <PomyoIcon name="lock" /> : null}
                    </button>
                ))}
            </div>

            <div
                className={styles.chart}
                data-dense={bars.length > 13 || undefined}
                role="img"
                aria-label={`Minutos de foco, últimos ${effective} dias: ${bars.map((d) => d.minutes).join(", ")}`}
            >
                {bars.map((d, i) => (
                    <div key={i} className={styles.col}>
                        {bars.length <= 13 && <span className={styles.value}>{d.minutes >= 1000 ? `${(d.minutes / 1000).toFixed(1).replace(".", ",")}k` : d.minutes || ""}</span>}
                        <div className={styles.bar} style={{ height: `${(d.minutes / max) * 100}%` }} />
                        <span className={styles.day}>{d.label}</span>
                    </div>
                ))}
            </div>

            </div>

            <div className={styles.column}>
                        <h3>Meta diária</h3>
                        <label className={styles.goal}>
                            <span>Minutos de foco por dia (0 = sem meta)</span>
                            <input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={720}
                                value={goalDraft ?? String(goal)}
                                onChange={(e) => setGoalDraft(e.target.value)}
                                onBlur={() => {
                                    if (goalDraft === null) return;
                                    update({ dailyGoalMinutes: Math.min(720, Math.max(0, Math.round(Number(goalDraft)) || 0)) });
                                    setGoalDraft(null);
                                }}
                            />
                        </label>
                        {goal > 0 && (
                            <div>
                                <div className={styles.progress} role="progressbar" aria-label="Meta diária" aria-valuenow={goalPct} aria-valuemin={0} aria-valuemax={100}>
                                    <div style={{ width: `${goalPct}%` }} />
                                </div>
                                <small className={styles.hintSmall}>
                                    {todayMinutes} de {goal} min hoje{goalPct >= 100 ? " — meta batida!" : ""}
                                </small>
                            </div>
                        )}

            {isPro ? (
                <>
                    <div className={styles.tiles}>
                        <div className={styles.tile}><strong>{summary.avg}</strong><span>min por dia (média)</span></div>
                        <div className={styles.tile}>
                            <strong>{summary.bestMinutes}</strong>
                            <span>
                                melhor dia{summary.bestDate ? ` · ${summary.bestDate.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}` : ""}
                            </span>
                        </div>
                    </div>

                    <h3>Quando você mais foca</h3>
                    <div className={styles.heat} role="img" aria-label="Mapa de calor de foco por dia da semana e hora">
                        {grid.map((row, d) => (
                            <div key={d} className={styles.heatRow}>
                                <span className={styles.heatLabel}>{WEEKDAY_NAMES[d]}</span>
                                {row.map((m, h) => (
                                    <i
                                        key={h}
                                        title={`${WEEKDAY_NAMES[d]} ${h}h: ${Math.round(m)} min`}
                                        style={{ opacity: m ? 0.2 + 0.8 * (m / gridMax) : 0.08 }}
                                    />
                                ))}
                            </div>
                        ))}
                        <div className={styles.heatAxis}><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div>
                    </div>

                    {byTodo.length > 0 && (
                        <>
                            <h3>Foco por tarefa</h3>
                            <ul className={styles.byTodo}>
                                {byTodo.map((r) => (
                                    <li key={r.todoId}><span>{r.name}</span><strong>{r.minutes} min</strong></li>
                                ))}
                            </ul>
                        </>
                    )}

                    <button type="button" className={styles.action} onClick={() => void exportCsv()}>
                        Exportar histórico (CSV)
                    </button>
                    {message && <small className={styles.hintSmall} role="status">{message}</small>}
                </>
            ) : (
                <button type="button" className={styles.teaser} onClick={openPaywall}>
                    <strong><PomyoIcon name="star" /> Estatísticas avançadas</strong>
                    <span>30 dias, 90 dias e 12 meses, média diária, mapa de calor e exportação CSV.</span>
                </button>
            )}
            </div>
        </div>
    );
};
