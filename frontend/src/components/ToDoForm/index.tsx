import { PomyoIcon } from "../Icons/PomyoIcon";
import { useState } from "react";
import styles from "./to-do-form.module.css";
import type { Todo } from "../../contexts/types";
import { usePro } from "../../hooks/usePro";
import { Select } from "../Select";
import type { Recurrence } from "../../contexts/types";

type ToDoFormProps = {
    onSubmit: (formData: FormData) => void;
    defaultValue?: string;
    todo?: Todo | null;
};

export function ToDoForm({ onSubmit, defaultValue, todo }: ToDoFormProps) {
    const { isPro } = usePro();
    const [recurrence, setRecurrence] = useState<Recurrence | "">(todo?.recurrence ?? "");
    return (
        <form
            className={styles.todo}
            action={(formData) => {
                onSubmit(formData);
                setRecurrence("");
            }}
        >
            <span className={styles.emoji} aria-hidden="true"><PomyoIcon name={defaultValue ? "edit" : "tomato"} /></span>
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

            <div className={styles.proFields}>
                <label>
                    Data
                    <input type="date" name="dueDate" defaultValue={todo?.dueDate ?? ""} />
                </label>
            </div>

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
                    <Select<Recurrence | "">
                        label="Repetir"
                        name="recurrence"
                        value={recurrence}
                        onChange={setRecurrence}
                        options={[
                            { value: "", label: "Não repete" },
                            { value: "daily", label: "Todo dia" },
                            { value: "weekdays", label: "Dias úteis" },
                            { value: "weekly", label: "Toda semana" },
                        ]}
                    />
                </div>
            ) : null}

            <button type="submit">
                Salvar Tarefa
            </button>

            {!isPro && (
                <p className={styles.proNote}>
                    <PomyoIcon name="lock" /> Tags, estimativa e repetição são do Pomyo Pro
                </p>
            )}
        </form>
    );
}

export default ToDoForm;