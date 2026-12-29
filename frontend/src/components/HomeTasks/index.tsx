import { useState } from "react";
import styles from "./hometasks.module.css";
import card from "../Card/card.module.css";
import { CardTodo } from "../Card";
import { useTodo } from "../../hooks/useTodo";

const HIDDEN_KEY = "home:tasks-hidden";

// Lista de tarefas ao lado do bichinho na tela de foco (só desktop); a escolha de esconder fica no aparelho
export const HomeTasks = () => {
    const [hidden, setHidden] = useState(() => localStorage.getItem(HIDDEN_KEY) !== "0");
    const { openFormTodoDialog } = useTodo();

    const toggle = () => {
        localStorage.setItem(HIDDEN_KEY, hidden ? "0" : "1");
        setHidden(!hidden);
    };

    if (hidden) {
        return (
            <button type="button" className={styles.show} onClick={toggle}>
                📝 Mostrar tarefas
            </button>
        );
    }

    return (
        <aside className={styles.panel} aria-label="Tarefas">
            <header className={styles.header}>
                <h2>📝 Tarefas</h2>
                <button type="button" onClick={() => openFormTodoDialog()} aria-label="Adicionar tarefa">+</button>
                <button type="button" onClick={toggle} aria-label="Esconder tarefas">✕</button>
            </header>
            <div className={`${card.sideList} ${styles.body}`}>
                <CardTodo />
            </div>
        </aside>
    );
};
