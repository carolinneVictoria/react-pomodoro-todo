export type Todo = {
    id: string;
    description: string;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
    // exclusão lógica: necessária para propagar a remoção na sincronização
    deletedAt?: string | null;
};

export type TodoContextType = {
    todos: Todo[];
    allTodos: Todo[];
    replaceAllTodos: (todos: Todo[]) => void;
    addTodo: (formData: FormData) => void;
    editTodo: (formData: FormData) => void;
    deleteTodo: (id: string) => void;
    toggleTodoCompleted: (id: string) => void;
    showDialog: boolean;
    openFormTodoDialog: (todo?: Todo) => void;
    closeFormTodoDialog: () => void;
    selectedTodo: Todo | null;
};