import styles from "./to-do-form.module.css";
import type { Todo } from "../../contexts/types";
import { usePro } from "../../hooks/usePro";

type ToDoFormProps = {
    onSubmit: (formData: FormData) => void;
    defaultValue?: string;
    todo?: Todo | null;
};

export function ToDoForm({ onSubmit, defaultValue, todo }: ToDoFormProps) {
    const { isPro, openPaywall } = usePro();
    return (
        <form
            className={styles.todo}
            action={(formData) => {
                onSubmit(formData);
            }}
        >
            <span className={styles.emoji} aria-hidden="true">{defaultValue ? "✏️" : "🍅"}</span>
            <h2 className={styles.title}>{defaultValue ? "Editar Tarefa" : "Nova Tarefa"}</h2>
            <p className={styles.hint}>
                {defaultValue ? "Ajuste o que precisar, com calma" : "O que vamos fazer juntos?"}
            </p>

            <input
                type="text"
                maxLength={500}
                name="description"
                placeholder="Escreva aqui…"
                aria-label="Descrição da tarefa"
                defaultValue={defaultValue}
                required
            />

            {isPro ? (
                <div className={styles.proFields}>
                    <label>
                        Tag
                        <input type="text" name="tag" maxLength={30} placeholder="ex.: estudo" defaultValue={todo?.tag ?? ""} />
                    </label>
                    <label>
                        Pomodoros estimados
                        <input type="number" name="estimatedPomodoros" inputMode="numeric" min={1} max={20} defaultValue={todo?.estimatedPomodoros ?? ""} />
                    </label>
                    <label>
                        Repetir
                        <select name="recurrence" defaultValue={todo?.recurrence ?? ""}>
                            <option value="">Não repete</option>
                            <option value="daily">Todo dia</option>
                            <option value="weekdays">Dias úteis</option>
                            <option value="weekly">Toda semana</option>
                        </select>
                    </label>
                    <label>
                        Data
                        <input type="date" name="dueDate" defaultValue={todo?.dueDate ?? ""} />
                    </label>
                </div>
            ) : (
                <button type="button" className={styles.proTeaser} onClick={openPaywall}>
                    🔒 Tarefas Pro: tags, estimativa, data e repetição
                </button>
            )}

            <button type="submit">
                Salvar Tarefa
            </button>
        </form>
    );
}

export default ToDoForm;