import { createContext } from "react";

export type SyncStatus = "idle" | "syncing" | "ok" | "error";

export type SyncContextType = {
    status: SyncStatus;
    lastSyncAt: string | null;
    syncNow: () => void;
};

export const SyncContext = createContext<SyncContextType>({
    status: "idle",
    lastSyncAt: null,
    syncNow: () => {},
});
