import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Todo } from "../../contexts/types";
import TodoContext from "./TodoContext";
import { todoRepository } from "../../data";

type TodoProps = {
    children: ReactNode;
}

const TOMBSTONE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const TodoProvider = ({ children }: TodoProps) => {
    // allTodos inclui as exclusões lógicas (deletedAt); `todos` é o que a UI enxerga
    const [allTodos, setAllTodos] = useState<Todo[]>([]);
    const [loaded, setLoaded] = useState(false);

    const [showDialog, setShowDialog] = useState(false);
    const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

    useEffect(() => {
        let active = true;
        todoRepository.list().then((saved) => {
            if (!active) return;
            setAllTodos(saved);
            setLoaded(true);
        });
        return () => {
            active = false;
        };
    }, []);

    // só persiste depois de carregar, para não sobrescrever os dados salvos com []
    useEffect(() => {
        if (!loaded) return;
        const limit = Date.now() - TOMBSTONE_TTL_MS;
        void todoRepository.save(
            allTodos.filter((t) => !t.deletedAt || Date.parse(t.deletedAt) > limit)
        );
    }, [allTodos, loaded]);

    const todos = useMemo(() => allTodos.filter((t) => !t.deletedAt), [allTodos]);

    const openFormTodoDialog = (todo?: Todo) => {
        if (todo) {
            setSelectedTodo(todo);
        }
        setShowDialog(true);
    }

    const closeFormTodoDialog = () => {
        setShowDialog(false);
        setSelectedTodo(null);
    }

    const addTodo = (formData: FormData) => {
        const description = formData.get("description")?.toString() ?? "";
        const now = new Date().toISOString();
        setAllTodos(prevState => {
            const todo: Todo = {
                id: crypto.randomUUID(),
                description,
                completed: false,
                createdAt: now,
                updatedAt: now,
            }
            return [...prevState, todo]
        })
    };

    const touch = (id: string, change: (todo: Todo) => Partial<Todo>) => {
        const now = new Date().toISOString();
        setAllTodos(prevState =>
            prevState.map(todo =>
                todo.id === id ? { ...todo, ...change(todo), updatedAt: now } : todo
            )
        );
    };

    const editTodo = (formData: FormData) => {
        const description = formData.get("description")?.toString() ?? "";
        if (selectedTodo) touch(selectedTodo.id, () => ({ description }));
    };

    const deleteTodo = (id: string) => {
        touch(id, () => ({ deletedAt: new Date().toISOString() }));
    };

    const toggleTodoCompleted = (id: string) => {
        touch(id, (todo) => ({ completed: !todo.completed }));
    };

    const replaceAllTodos = useCallback((next: Todo[]) => setAllTodos(next), []);

    if (!loaded) return null;

    return (
        <TodoContext.Provider value={{
            todos,
            allTodos,
            replaceAllTodos,
            addTodo,
            toggleTodoCompleted,
            deleteTodo,
            showDialog,
            openFormTodoDialog,
            closeFormTodoDialog,
            selectedTodo,
            editTodo
        }}
        >
            {children}
        </TodoContext.Provider>
    )
}

export default TodoProvider;
