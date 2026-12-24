import { useState, type ReactNode } from "react";
import styles from "./card.module.css";

import { Tomato } from "../Tomato";
import { IconBook, IconCup, IconMoon, IconPause, IconPlay, IconReset } from "../Icons";
import type { PomodoroMode } from "../Timer/Timer";
import { useTimer } from "../../hooks/useTimer";
import AddTask from "../AddTask";
import ToDoGroup from "../ToDoGroup";
import { useTodo } from "../../hooks/useTodo";
import { stageIndex } from "../../lib/pet";
import { usePro } from "../../hooks/usePro";
import { completedDay, completedSections, pendingSections } from "../../lib/todoGroups";
import { ymd } from "../../lib/recurrence";
import { useDiscardGuard } from "../../hooks/useDiscardGuard";
import { ConfirmDiscard } from "../ConfirmDiscard";

// import ToDoForm from "../ToDoForm"; // importe quando existir

type CardProps = {
    children: ReactNode;
};

type CardTodoProps = {
    children?: ReactNode;
}

const Card = ({ children }: CardProps) => {
    return (
        <section className={styles.principalcard}>
            {children}
        </section>
    );
};

const MODE_OPTIONS: { key: PomodoroMode; icon: ReactNode }[] = [
    { key: "pomodoro", icon: <IconBook /> },
    { key: "short", icon: <IconCup /> },
    { key: "long", icon: <IconMoon /> },
];

// mensagens carinhosas, curtas e sem cobrança
function cheer(mode: PomodoroMode, running: boolean, started: boolean) {
    if (mode === "short") return running ? "Hora de respirar" : "Respire fundinho, você merece";
    if (mode === "long") return running ? "Soneca boa, tomatinho" : "Descanso longo: vá com calma";
    if (running) return "Você está indo muito bem!";
    return started ? "Sem pressa, a gente continua" : "Vamos focar juntinhos";
}

export const CardPomodoro = () => {
    const timer = useTimer();
    const { guard, dialog } = useDiscardGuard();
    const started = timer.secondsLeft < timer.totalSeconds;
    const { todos } = useTodo();
    const focusTodo = todos.find((t) => t.id === timer.activeTodoId);
    const actionLabel = timer.isRunning ? "Pausar" : started ? "Continuar" : "Iniciar";

    return (
        <>
            <div className={styles.tabs} role="tablist" aria-label="Modo do cronômetro">
                {MODE_OPTIONS.map(({ key, icon }) => (
                    <button
                        key={key}
                        role="tab"
                        aria-selected={timer.mode === key}
                        className={`${styles.btnoption} ${timer.mode === key ? styles.ativo : ""}`}
                        onClick={() => {
                            if (key !== timer.mode) guard(() => timer.changeMode(key));
                        }}
                    >
                        {icon}
                        <span>{timer.modes[key].label}</span>
                    </button>
                ))}
            </div>

            <div
                className={styles.cycleDots}
                aria-label={`${timer.cycle} de ${timer.cyclesUntilLong} tomatinhos no ciclo`}
            >
                {Array.from({ length: timer.cyclesUntilLong }, (_, i) => (
                    <span key={i} className={i < timer.cycle ? styles.dotOn : styles.dot} />
                ))}
            </div>

            <div className={styles.tomatoContainer}>
                <Tomato
                    time={timer.formattedTime}
                    mode={timer.mode}
                    secondsLeft={timer.secondsLeft}
                    totalSeconds={timer.totalSeconds}
                    isRunning={timer.isRunning}
                    stage={stageIndex(timer.totalPomodoros)}
                />
            </div>

            <p className={styles.message} aria-live="polite">
                {cheer(timer.mode, timer.isRunning, started)}
            </p>

            <div className={styles.buttonGroup}>
                <button className={styles.btniniciar} onClick={timer.toggle}>
                    {timer.isRunning ? <IconPause /> : <IconPlay />}
                    <span>{actionLabel}</span>
                </button>

                <button className={styles.btnreiniciar} onClick={() => guard(timer.reset)} aria-label="Reiniciar">
                    <IconReset />
                </button>
            </div>

            {focusTodo && (
                <div className={styles.chips}>
                    <button type="button" className={styles.chip} onClick={() => timer.setActiveTodoId(null)} aria-label="Tirar a tarefa do foco">
                        🎯 {focusTodo.description.slice(0, 40)} ✕
                    </button>
                </div>
            )}

            <div className={styles.chips}>
                <span className={styles.chip}>⏱️ {timer.modes[timer.mode].minutes} min</span>
                <span className={styles.chip}>🍅 {timer.cycle} de {timer.cyclesUntilLong} tomatinhos</span>
            </div>

            <ConfirmDiscard {...dialog} />
        </>
    );
};

export const CardAddTask = ({ children }: CardTodoProps) => {
    return (
        <>
            <div className={styles.text}>
                <h2>📝 Tarefas do dia</h2>
                <AddTask>
                    {children}
                </AddTask>
            </div>
        </>
    );
};

export const CardTodo = () => {
    const { todos } = useTodo();

    const [filter, setFilter] = useState<"pending" | "completed">("pending");

    const { isPro } = usePro();
    const [tagFilter, setTagFilter] = useState<string | null>(null);
    const tags = [...new Set(todos.map((t) => t.tag).filter((t): t is string => !!t))];
    const activeTag = isPro && tagFilter && tags.includes(tagFilter) ? tagFilter : null;
    const byTag = activeTag ? todos.filter((t) => t.tag === activeTag) : todos;

    const pendingTodos = byTag.filter((todo) => !todo.completed);
    const completedTodos = byTag.filter((todo) => todo.completed);

    const sections =
        filter === "pending" ? pendingSections(pendingTodos) : completedSections(completedTodos);

    // o progresso é do dia: tarefas concluídas em dias anteriores não entram na conta
    const today = ymd(new Date());
    const completedCount = completedTodos.filter((t) => completedDay(t) === today).length;
    const totalTodos = completedCount + pendingTodos.length;

    const progress =
        totalTodos === 0 ? 0 : (completedCount / totalTodos) * 100;

    return (
        <>
            <div className={styles.todoActions}>
                <button
                    onClick={() => setFilter("pending")}
                    className={filter === "pending" ? styles.active : ""}
                >
                    Pra fazer ({pendingTodos.length})
                </button>

                <button
                    onClick={() => setFilter("completed")}
                    className={filter === "completed" ? styles.active : ""}
                >
                    Prontinhas ({completedTodos.length})
                </button>
            </div>

            {isPro && tags.length > 0 && (
                <div className={styles.chips}>
                    <button type="button" className={styles.chip} aria-pressed={!activeTag} onClick={() => setTagFilter(null)}>
                        Todas
                    </button>
                    {tags.map((tag) => (
                        <button key={tag} type="button" className={styles.chip} aria-pressed={activeTag === tag} onClick={() => setTagFilter(tag)}>
                            #{tag}
                        </button>
                    ))}
                </div>
            )}

            <div className={styles.tarefaContainer}>
                <ToDoGroup sections={sections} />
            </div>

            <hr className={styles.divisor} />

            <div className={styles.progressoContainer}>
                <h4>
                    {completedCount} de {totalTodos} prontinhas hoje!
                </h4>

                <div className={styles.progressoInfo}>
                    <div
                        className={styles.barra}
                        role="progressbar"
                        aria-label="Tarefas concluídas"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(progress)}
                    >
                        <div
                            className={styles.preenchimento}
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <span>{Math.round(progress)}%</span>
                </div>
            </div>
        </>
    );
};

Card.Pomodoro = CardPomodoro;
Card.Todo = CardTodo;
Card.Add = CardAddTask;

export default Card;
