import { PomyoIcon } from "../Icons/PomyoIcon";
import { use } from "react";
import TodoContext from "../TodoProvider/TodoContext";
import type { Todo } from "../../contexts/types";
import { IconPencil } from "../Icons";
import styles from "./todoitem.module.css"
import { useTimer } from "../../hooks/useTimer";
import { usePro } from "../../hooks/usePro";
import { ymd } from "../../lib/recurrence";
import { IconTrash } from '../Icons/index';

type ToDoItemProps = {
    item: Todo;
}

const ToDoItem = ({ item }: ToDoItemProps) => {
    const context = use(TodoContext);

    if (!context) {
        throw new Error("ToDoItem deve ser usado dentro de TodoProvider");
    }

    const {
        toggleTodoCompleted,
        deleteTodo,
        openFormTodoDialog,
    } = context;

    const { activeTodoId, setActiveTodoId, pomodorosByTodo } = useTimer();
    const { isPro, openPaywall } = usePro();
    const done = pomodorosByTodo[item.id] ?? 0;
    const isActive = activeTodoId === item.id;
    const today = ymd(new Date());
    const dueLabel = !item.dueDate ? null
        : item.dueDate === today ? "Hoje"
        : new Date(`${item.dueDate}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    const overdue = !!item.dueDate && item.dueDate < today && !item.completed;
    const RECUR_LABEL = { daily: "todo dia", weekdays: "dias úteis", weekly: "toda semana" } as const;

    const classNames = [styles.todoItem];

    if (item.completed) {
        classNames.push(styles.completed);
    }

    return (
        <li className={classNames.join(" ")}>
            <div className={styles.details}>
                <input
                    checked={item.completed}
                    onChange={() => toggleTodoCompleted(item.id)}
                    type="checkbox"
                    aria-label={`Concluir: ${item.description}`}
                    className={styles.checkbox}
                />

                <p className={styles.description}>
                    {item.description}
                </p>

                <div className={styles.actions}>
                    {!item.completed && (
                        <button
                            className={`${styles.btn} ${isActive ? styles.focusOn : ""}`}
                            aria-pressed={isActive}
                            aria-label={isActive ? "Tirar do foco" : "Focar nesta tarefa"}
                            onClick={() => (isPro ? setActiveTodoId(isActive ? null : item.id) : openPaywall())}
                        >
                            <PomyoIcon name="target" />
                        </button>
                    )}
                    <button
                        className={styles.btn}
                        aria-label={`Editar: ${item.description}`}
                        onClick={() => openFormTodoDialog(item)}
                    >
                        <IconPencil />
                    </button>
                    <button
                        className={styles.btn}
                        aria-label={`Excluir: ${item.description}`}
                        onClick={() => deleteTodo(item.id)}
                    >
                        <IconTrash />
                    </button>
                </div>
            </div>

            {(item.tag || item.estimatedPomodoros || done > 0 || dueLabel || item.recurrence) && (
                <div className={styles.badges}>
                    {item.tag && <span className={styles.badge}>#{item.tag}</span>}
                    {(item.estimatedPomodoros || done > 0) && (
                        <span className={styles.badge}><PomyoIcon name="tomato" /> {done}{item.estimatedPomodoros ? `/${item.estimatedPomodoros}` : ""}</span>
                    )}
                    {dueLabel && <span className={`${styles.badge} ${overdue ? styles.overdue : ""}`}><PomyoIcon name="calendar" /> {dueLabel}</span>}
                    {item.recurrence && <span className={styles.badge}><PomyoIcon name="repeat" /> {RECUR_LABEL[item.recurrence]}</span>}
                </div>
            )}
        </li>
    )
}

export default ToDoItem;