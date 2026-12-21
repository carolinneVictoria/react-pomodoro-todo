import styles from "./to-do-form.module.css";

type ToDoFormProps = {
    onSubmit: (formData: FormData) => void;
    defaultValue?: string;
};

export function ToDoForm({ onSubmit, defaultValue }: ToDoFormProps) {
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

            <button type="submit">
                Salvar Tarefa
            </button>
        </form>
    );
}

export default ToDoForm;