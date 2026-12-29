import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SyncContext, type SyncStatus } from "../../contexts/SyncContext";
import { useAuth } from "../../hooks/useAuth";
import { useSettings } from "../../hooks/useSettings";
import { useTodo } from "../../hooks/useTodo";
import { sessionRepository } from "../../data";
import { supabase } from "../../lib/supabase";
import { countRemoteTodos, syncSessions, syncSettings, syncTodos, type TodoSyncMode } from "../../lib/sync";

const SYNCED_USER_KEY = "pomodoro:synced-user";
const DEBOUNCE_MS = 2000;

const SyncProvider = ({ children }: { children: ReactNode }) => {
    const { user, loading } = useAuth();
    const { allTodos, replaceAllTodos } = useTodo();
    const settings = useSettings();

    const [status, setStatus] = useState<SyncStatus>("idle");
    const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);

    // usuário cujo sync terminou desde a última vez que o app mudou de visibilidade
    const [freshFor, setFreshFor] = useState<string | null>(null);

    // sempre os dados mais recentes, sem recriar o callback a cada mudança
    const latest = useRef({ allTodos, settings, replaceAllTodos });
    useEffect(() => {
        latest.current = { allTodos, settings, replaceAllTodos };
    });
    const busy = useRef(false);

    const userId = user?.id;

    const sync = useCallback(async () => {
        if (!supabase || !userId || busy.current) return;
        busy.current = true;
        setStatus("syncing");
        try {
            const { allTodos: localTodos, settings: localSettings, replaceAllTodos: replaceTodos } = latest.current;

            // primeiro login neste aparelho: se os dois lados têm dados, pergunta antes de combinar
            let mode: TodoSyncMode = "merge";
            if (localStorage.getItem(SYNCED_USER_KEY) !== userId) {
                const localCount = localTodos.filter((t) => !t.deletedAt).length;
                if (localCount > 0 && (await countRemoteTodos(supabase)) > 0) {
                    const combine = window.confirm(
                        "Esta conta já tem dados na nuvem. OK: combinar com as tarefas deste aparelho. Cancelar: usar só os dados da nuvem."
                    );
                    if (!combine) mode = "cloud";
                }
            }

            const todos = await syncTodos(supabase, localTodos, mode);
            if (todos.changed) replaceTodos(todos.todos);

            const remoteSettings = await syncSettings(supabase, localSettings);
            if (remoteSettings) latest.current.settings.replace(remoteSettings);

            const sessions = await syncSessions(supabase, await sessionRepository.list());
            if (sessions.changed) await sessionRepository.saveAll(sessions.sessions);

            localStorage.setItem(SYNCED_USER_KEY, userId);
            setLastSyncAt(new Date().toISOString());
            setFreshFor(userId);
            setStatus("ok");
        } catch (error) {
            const { code, message } = error as { code?: string; message?: string };
            console.error("Falha na sincronização:", code, message);
            setStatus("error");
        } finally {
            busy.current = false;
        }
    }, [userId]);

    // ao entrar e após alterações (com debounce; ao entrar, quase imediato)
    const firstRun = useRef<string | null>(null);
    useEffect(() => {
        if (!userId) {
            firstRun.current = null;
            return;
        }
        const delay = firstRun.current === userId ? DEBOUNCE_MS : 0;
        firstRun.current = userId;
        const id = setTimeout(() => void sync(), delay);
        return () => clearTimeout(id);
    }, [userId, sync, allTodos, settings.updatedAt]);

    useEffect(() => {
        if (!userId) return;
        const onVisible = () => {
            setFreshFor(null);
            if (document.visibilityState === "visible") void sync();
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => document.removeEventListener("visibilitychange", onVisible);
    }, [userId, sync]);

    const fresh = !loading && (!supabase || !userId || freshFor === userId);

    const value = useMemo(
        () => ({ status, lastSyncAt, fresh, syncNow: () => void sync() }),
        [status, lastSyncAt, fresh, sync]
    );

    return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};

export default SyncProvider;
