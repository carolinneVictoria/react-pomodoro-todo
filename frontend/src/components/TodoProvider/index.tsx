import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Recurrence, Todo } from "../../contexts/types";
import TodoContext from "./TodoContext";
import { todoRepository } from "../../data";
import { nextDueDate } from "../../lib/recurrence";
import { usePro } from "../../hooks/usePro";

const RECURRENCES: Recurrence[] = ["daily", "weekdays", "weekly"];

// a data é grátis
function dueDateField(formData: FormData): Partial<Todo> {
    const due = formData.get("dueDate")?.toString() ?? "";
    return { dueDate: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : null };
}

// só lê os campos Pro se o formulário os enviou (o form grátis não os renderiza)
function proFields(formData: FormData): Partial<Todo> {
    if (!formData.has("tag")) return {};
    const tag = formData.get("tag")?.toString().trim().slice(0, 30) ?? "";
    const est = Math.round(Number(formData.get("estimatedPomodoros")));
    const rec = formData.get("recurrence")?.toString() as Recurrence;
    return {
        tag: tag || null,
        estimatedPomodoros: est >= 1 && est <= 20 ? est : null,
        recurrence: RECURRENCES.includes(rec) ? rec : null,
    };
}

type TodoProps = {
    children: ReactNode;
}

const TOMBSTONE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const TodoProvider = ({ children }: TodoProps) => {
    // allTodos inclui as exclusões lógicas (deletedAt); `todos` é o que a UI enxerga
    const { isPro } = usePro();
    const [allTodos, setAllTodos] = useState<Todo[]>([]);
    const [loaded, setLoaded] = useState(false);

    const [showDialog, setShowDialog] = useState(false);
    const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
    const [lastDeletedId, setLastDeletedId] = useState<string | null>(null);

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
                ...dueDateField(formData),
                ...(isPro && proFields(formData)),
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
        if (selectedTodo) touch(selectedTodo.id, () => ({ description, ...dueDateField(formData), ...(isPro && proFields(formData)) }));
    };

    const deleteTodo = (id: string) => {
        touch(id, () => ({ deletedAt: new Date().toISOString() }));
        setLastDeletedId(id);
    };

    const undoDelete = () => {
        if (lastDeletedId) touch(lastDeletedId, () => ({ deletedAt: null }));
        setLastDeletedId(null);
    };

    const dismissUndo = useCallback(() => setLastDeletedId(null), []);

    const toggleTodoCompleted = (id: string) => {
        const now = new Date().toISOString();
        setAllTodos((prev) => {
            const current = prev.find((t) => t.id === id);
            if (!current) return prev;
            const completed = !current.completed;
            // tarefa recorrente (Pro): ao concluir, cria a próxima ocorrência uma única vez
            const spawn = completed && isPro && current.recurrence && !current.recurrenceSpawned;
            const next = prev.map((t) =>
                t.id === id ? { ...t, completed, completedAt: completed ? now : null, updatedAt: now, ...(spawn && { recurrenceSpawned: true }) } : t
            );
            if (!spawn) return next;
            return [...next, {
                id: crypto.randomUUID(),
                description: current.description,
                completed: false,
                createdAt: now,
                updatedAt: now,
                tag: current.tag,
                estimatedPomodoros: current.estimatedPomodoros,
                recurrence: current.recurrence,
                dueDate: nextDueDate(current.recurrence!, current.dueDate),
            }];
        });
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
            lastDeletedId,
            undoDelete,
            dismissUndo,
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
