import type { SupabaseClient } from "@supabase/supabase-js";
import type { Recurrence, Todo } from "../contexts/types";
import type { FocusSession, Settings } from "../data";

type TodoRow = {
    id: string;
    description: string;
    completed: boolean;
    created_at: string;
    updated_at: string;
    completed_at: string | null;
    deleted_at: string | null;
    tag: string | null;
    estimated_pomodoros: number | null;
    recurrence: Recurrence | null;
    due_date: string | null;
    recurrence_spawned: boolean | null;
};

const iso = (value: string) => new Date(value).toISOString();
const time = (value: string) => Date.parse(value) || 0;

const fromRow = (r: TodoRow): Todo => ({
    id: r.id,
    description: r.description,
    completed: r.completed,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
    completedAt: r.completed_at ? iso(r.completed_at) : null,
    deletedAt: r.deleted_at ? iso(r.deleted_at) : null,
    tag: r.tag,
    estimatedPomodoros: r.estimated_pomodoros,
    recurrence: r.recurrence,
    dueDate: r.due_date,
    recurrenceSpawned: r.recurrence_spawned ?? false,
});

const toRow = (t: Todo) => ({
    id: t.id,
    description: t.description,
    completed: t.completed,
    created_at: t.createdAt,
    updated_at: t.updatedAt,
    completed_at: t.completedAt ?? null,
    deleted_at: t.deletedAt ?? null,
    tag: t.tag ?? null,
    estimated_pomodoros: t.estimatedPomodoros ?? null,
    recurrence: t.recurrence ?? null,
    due_date: t.dueDate ?? null,
    recurrence_spawned: t.recurrenceSpawned ?? false,
});

export type TodoSyncMode = "merge" | "cloud";

// Tarefas: "última escrita vence" por tarefa, comparando updatedAt.
export async function syncTodos(
    db: SupabaseClient,
    local: Todo[],
    mode: TodoSyncMode
): Promise<{ todos: Todo[]; changed: boolean }> {
    const { data, error } = await db.from("todos").select("*");
    if (error) throw error;
    const remote = new Map((data as TodoRow[]).map((r) => [r.id, fromRow(r)]));

    if (mode === "cloud") {
        return { todos: [...remote.values()], changed: true };
    }

    const merged = new Map(local.map((t) => [t.id, t]));
    let changed = false;
    for (const [id, r] of remote) {
        const l = merged.get(id);
        if (!l || time(r.updatedAt) > time(l.updatedAt)) {
            merged.set(id, r);
            changed = true;
        }
    }

    const toPush = [...merged.values()].filter((t) => {
        const r = remote.get(t.id);
        return !r || time(t.updatedAt) > time(r.updatedAt);
    });
    if (toPush.length) {
        const { error: upsertError } = await db.from("todos").upsert(toPush.map(toRow));
        if (upsertError) throw upsertError;
    }

    return { todos: [...merged.values()], changed };
}

// Campos sincronizados; onboarded/acceptedTermsAt são decisões deste aparelho.
const SYNCED_KEYS = ["durations", "userName", "cyclesUntilLong", "autoStart", "sound", "vibration", "theme", "dailyGoalMinutes", "petName", "petLook", "tamagotchi", "reminders", "dailyReminderTime", "taskReminders", "streakAlerts"] as const;

export async function syncSettings(
    db: SupabaseClient,
    local: Settings
): Promise<Settings | null> {
    const { data, error } = await db.from("settings").select("data, updated_at").maybeSingle();
    if (error) throw error;

    const remoteAt = data ? iso(data.updated_at) : "";
    if (data && time(remoteAt) > time(local.updatedAt)) {
        return { ...local, ...(data.data as Partial<Settings>), updatedAt: remoteAt };
    }

    if (!data || time(local.updatedAt) > time(remoteAt)) {
        const payload = Object.fromEntries(SYNCED_KEYS.map((k) => [k, local[k]]));
        const { error: upsertError } = await db
            .from("settings")
            .upsert({ data: payload, updated_at: local.updatedAt || new Date().toISOString() });
        if (upsertError) throw upsertError;
    }
    return null;
}

type SessionRow = { id: string; mode: FocusSession["mode"]; started_at: string; duration_s: number; todo_id: string | null };

// Sessões de foco só são acrescentadas: une as duas listas por id.
export async function syncSessions(
    db: SupabaseClient,
    local: FocusSession[]
): Promise<{ sessions: FocusSession[]; changed: boolean }> {
    const { data, error } = await db.from("focus_sessions").select("id, mode, started_at, duration_s, todo_id");
    if (error) throw error;
    const remote = new Map(
        (data as SessionRow[]).map((r) => [
            r.id,
            { id: r.id, mode: r.mode, startedAt: iso(r.started_at), durationS: r.duration_s, ...(r.todo_id && { todoId: r.todo_id }) } as FocusSession,
        ])
    );

    const merged = new Map(local.map((s) => [s.id, s]));
    let changed = false;
    for (const [id, s] of remote) {
        if (!merged.has(id)) {
            merged.set(id, s);
            changed = true;
        }
    }

    const toPush = local.filter((s) => !remote.has(s.id));
    if (toPush.length) {
        const { error: insertError } = await db.from("focus_sessions").upsert(
            toPush.map((s) => ({ id: s.id, mode: s.mode, started_at: s.startedAt, duration_s: s.durationS, todo_id: s.todoId ?? null })),
            { ignoreDuplicates: true }
        );
        if (insertError) throw insertError;
    }
    return { sessions: [...merged.values()], changed };
}

export async function countRemoteTodos(db: SupabaseClient): Promise<number> {
    const { count, error } = await db
        .from("todos")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null);
    if (error) throw error;
    return count ?? 0;
}
