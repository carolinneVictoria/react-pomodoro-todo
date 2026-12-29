import { useState } from "react";
import { completedDay, completedSections, pendingSections } from "../lib/todoGroups";
import { ymd } from "../lib/recurrence";
import { useTodo } from "./useTodo";
import { usePro } from "./usePro";

export function useTodoList() {
    const { todos } = useTodo();

    const [filter, setFilter] = useState<"pending" | "completed">("pending");

    const { isPro } = usePro();
    const [tagFilter, setTagFilter] = useState<string | null>(null);
    const tags = [...new Set(todos.map((t) => t.tag).filter((t): t is string => !!t))];
    const activeTag = isPro && tagFilter && tags.includes(tagFilter) ? tagFilter : null;
    const byTag = activeTag ? todos.filter((t) => t.tag === activeTag) : todos;

    const pendingTodos = byTag.filter((todo) => !todo.completed);
    const completedTodos = byTag.filter((todo) => todo.completed);

    const sections =
        filter === "pending" ? pendingSections(pendingTodos) : completedSections(completedTodos);

    // o progresso é do dia: tarefas concluídas em dias anteriores não entram na conta
    const today = ymd(new Date());
    const completedCount = completedTodos.filter((t) => completedDay(t) === today).length;
    const totalTodos = completedCount + pendingTodos.length;

    const progress =
        totalTodos === 0 ? 0 : (completedCount / totalTodos) * 100;

    return { filter, setFilter, isPro, tags, activeTag, setTagFilter, sections, pendingTodos, completedTodos, completedCount, totalTodos, progress };
}
