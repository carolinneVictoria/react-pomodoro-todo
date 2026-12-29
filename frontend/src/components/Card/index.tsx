import { useState, type ReactNode } from "react";
import styles from "./card.module.css";

import AddTask from "../AddTask";
import ToDoGroup from "../ToDoGroup";
import { useTodo } from "../../hooks/useTodo";
import { usePro } from "../../hooks/usePro";
import { completedDay, completedSections, pendingSections } from "../../lib/todoGroups";
import { ymd } from "../../lib/recurrence";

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

Card.Todo = CardTodo;
Card.Add = CardAddTask;

export default Card;
