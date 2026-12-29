import { createContext } from "react";

export type SyncStatus = "idle" | "syncing" | "ok" | "error";

export type SyncContextType = {
    status: SyncStatus;
    lastSyncAt: string | null;
    // false = os dados locais podem estar atrás da nuvem
    fresh: boolean;
    syncNow: () => void;
};

export const SyncContext = createContext<SyncContextType>({
    status: "idle",
    lastSyncAt: null,
    fresh: false,
    syncNow: () => {},
});
