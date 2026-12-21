import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";

export const isNative = Capacitor.isNativePlatform();

const TIMER_NOTIFICATION_ID = 1;

export async function initNative() {
    if (!isNative) return;
    await StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    await StatusBar.setBackgroundColor({ color: "#fffafb" }).catch(() => {});
    await SplashScreen.hide().catch(() => {});
}

// Pede permissão só quando o usuário inicia o primeiro timer (não na abertura do app).
async function ensureNotificationPermission(): Promise<boolean> {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === "granted") return true;
    if (current.display === "denied") return false;
    const asked = await LocalNotifications.requestPermissions();
    return asked.display === "granted";
}

export async function scheduleTimerEnd(endsAt: number, title: string, body: string) {
    if (!isNative) return;
    try {
        if (!(await ensureNotificationPermission())) return;
        await LocalNotifications.cancel({ notifications: [{ id: TIMER_NOTIFICATION_ID }] });
        await LocalNotifications.schedule({
            notifications: [{
                id: TIMER_NOTIFICATION_ID,
                title,
                body,
                schedule: { at: new Date(endsAt), allowWhileIdle: true },
            }],
        });
    } catch {
        /* notificação é um extra: falhar não deve quebrar o timer */
    }
}

export async function cancelTimerEnd() {
    if (!isNative) return;
    await LocalNotifications.cancel({ notifications: [{ id: TIMER_NOTIFICATION_ID }] }).catch(() => {});
}

export function hapticTap() {
    if (isNative) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    else navigator.vibrate?.(10);
}

export function hapticDone() {
    if (isNative) void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    else navigator.vibrate?.([200, 100, 200]);
}
