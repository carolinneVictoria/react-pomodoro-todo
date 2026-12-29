import { PomyoIcon } from "../Icons/PomyoIcon";
import { type ReactNode } from "react";
import styles from "./card.module.css";

import AddTask from "../AddTask";
import ToDoGroup from "../ToDoGroup";
import { useTodoList } from "../../hooks/useTodoList";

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
                <h2><PomyoIcon name="todo" /> Tarefas do dia</h2>
                <AddTask>
                    {children}
                </AddTask>
            </div>
        </>
    );
};

export const CardTodo = () => {
    const { filter, setFilter, isPro, tags, activeTag, setTagFilter, sections, pendingTodos, completedTodos, completedCount, totalTodos, progress } = useTodoList();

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
