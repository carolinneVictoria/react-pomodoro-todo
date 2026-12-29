import { PomyoIcon } from "../Icons/PomyoIcon";
import type { TodoSection } from "../../lib/todoGroups";
import ToDoItem from "../ToDoItem";
import ToDoList from "../ToDoList";
import styles from "./todogroup.module.css";

type TodoGroupProps = {
    sections: TodoSection[];
};

const List = ({ section }: { section: TodoSection }) => (
    <ToDoList>
        {section.todos.map((todo) => (
            <ToDoItem key={todo.id} item={todo} />
        ))}
    </ToDoList>
);

const TodoGroup = ({ sections }: TodoGroupProps) => {
    if (sections.length === 0) {
        return (
            <p className={styles.emptyState}>
                Nenhuma tarefa por aqui... adicione uma! <PomyoIcon name="sparkle" />
            </p>
        );
    }

    return (
        <div className={styles.tarefasContainer}>
            {sections.map((section) => {
                const heading = `${section.title} (${section.todos.length})`;
                return section.collapsed ? (
                    <details key={section.title} className={styles.section}>
                        <summary className={styles.heading}>{heading}</summary>
                        <List section={section} />
                    </details>
                ) : (
                    <section key={section.title} className={styles.section}>
                        <h3 className={styles.heading}>{heading}</h3>
                        <List section={section} />
                    </section>
                );
            })}
        </div>
    );
};

export default TodoGroup;
