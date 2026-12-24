export type Recurrence = "daily" | "weekdays" | "weekly";

export type Todo = {
    id: string;
    description: string;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
    // quando foi concluída (tarefas antigas não têm: usa-se updatedAt)
    completedAt?: string | null;
    // exclusão lógica: necessária para propagar a remoção na sincronização
    deletedAt?: string | null;
    // Tarefas Pro (todos opcionais; os dados permanecem se o Pro expirar)
    tag?: string | null;
    estimatedPomodoros?: number | null;
    recurrence?: Recurrence | null;
    dueDate?: string | null; // AAAA-MM-DD
    // já gerou a próxima ocorrência (evita duplicar ao desmarcar/marcar de novo)
    recurrenceSpawned?: boolean;
};

export type TodoContextType = {
    todos: Todo[];
    allTodos: Todo[];
    replaceAllTodos: (todos: Todo[]) => void;
    addTodo: (formData: FormData) => void;
    editTodo: (formData: FormData) => void;
    deleteTodo: (id: string) => void;
    lastDeletedId: string | null;
    undoDelete: () => void;
    dismissUndo: () => void;
    toggleTodoCompleted: (id: string) => void;
    showDialog: boolean;
    openFormTodoDialog: (todo?: Todo) => void;
    closeFormTodoDialog: () => void;
    selectedTodo: Todo | null;
};