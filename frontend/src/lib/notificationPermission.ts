import { useSyncExternalStore } from "react";
import { LocalNotifications } from "@capacitor/local-notifications";
import { isNative } from "./native";
import { webNotificationsSupported } from "./webNotifications";

export type NotificationStatus = "granted" | "denied" | "prompt";

type State = { status: NotificationStatus; promptOpen: boolean };

const EXPLAINED_KEY = "notif:explained";
let state: State = { status: "prompt", promptOpen: false };
const listeners = new Set<() => void>();
const setState = (patch: Partial<State>) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
};

export const notificationStore = {
    subscribe(l: () => void) {
        listeners.add(l);
        return () => void listeners.delete(l);
    },
    getSnapshot: () => state,
};

export function useNotificationPermission() {
    return useSyncExternalStore(notificationStore.subscribe, notificationStore.getSnapshot);
}

const toStatus = (display: string): NotificationStatus =>
    display === "granted" ? "granted" : display === "denied" ? "denied" : "prompt";

export async function refreshNotificationStatus() {
    if (!isNative) {
        if (webNotificationsSupported) setState({ status: toStatus(Notification.permission) });
        return;
    }
    try {
        const { display } = await LocalNotifications.checkPermissions();
        setState({ status: toStatus(display) });
    } catch {
        /* sem suporte: mantém o último estado */
    }
}

let started = false;
// Lê o estado ao abrir e sempre que o app volta ao primeiro plano (o usuário pode ter mudado nas configurações do Android)
export function initNotificationPermission() {
    if (started) return;
    started = true;
    void refreshNotificationStatus();
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") void refreshNotificationStatus();
    });
}

// Pede a permissão do sistema (o Android só mostra o aviso se ainda não foi recusado de vez)
export async function requestNotificationPermission(): Promise<boolean> {
    try {
        if (!isNative && !webNotificationsSupported) return false;
        const display = isNative
            ? (await LocalNotifications.requestPermissions()).display
            : await Notification.requestPermission();
        setState({ status: toStatus(display) });
        return display === "granted";
    } catch {
        return false;
    }
}

// Ao iniciar o cronômetro: explica o motivo antes do pedido do sistema (uma única vez)
export function explainNotificationsIfNeeded() {
    if ((!isNative && !webNotificationsSupported) || state.status !== "prompt") return;
    if (localStorage.getItem(EXPLAINED_KEY)) return;
    setState({ promptOpen: true });
}

export function closeNotificationPrompt() {
    localStorage.setItem(EXPLAINED_KEY, "1");
    setState({ promptOpen: false });
}
