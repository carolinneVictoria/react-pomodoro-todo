import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { cancelWebNotice, scheduleWebNotice } from "./webNotifications";
import { REMINDER_IDS, type Reminder } from "./reminders";
import type { PomodoroMode } from "../components/Timer/Timer";

export const isNative = Capacitor.isNativePlatform();

// Plugin nativo próprio (android/.../TimerNotificationPlugin.java): notificação fixa com contagem regressiva ao vivo
const TimerNotification = registerPlugin<{
    show(options: { title: string; body: string; endsAt: number; color: string }): Promise<void>;
    hide(): Promise<void>;
    keepAwake(options: { on: boolean }): Promise<void>;
    scheduleAlarm(options: { at: number; title: string; body: string; actions: { id: string; title: string }[] }): Promise<void>;
    cancelAlarm(): Promise<void>;
    addListener(event: "alarmAction", listener: (e: { actionId: string }) => void): Promise<PluginListenerHandle>;
}>("TimerNotification");

// cor de destaque do tema ativo (muda conforme o tema escolhido nas configurações)
function themeAccent() {
    return getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() || "#cc4552";
}

const RUNNING_TITLE: Record<PomodoroMode, string> = {
    pomodoro: "Foco em andamento",
    short: "Descanso curto",
    long: "Descanso longo",
};

const TIMER_NOTIFICATION_ID = 1;
const INVITE_NOTIFICATION_ID = 2;
const TIMER_CHANNEL = "timer";
const INVITE_CHANNEL = "invite";
const ACTIONS_AFTER_FOCUS = "AFTER_FOCUS";
const ACTIONS_AFTER_BREAK = "AFTER_BREAK";

const ACTIONS = {
    [ACTIONS_AFTER_FOCUS]: [
        { id: "start_break", title: "Iniciar descanso" },
        { id: "skip_break", title: "Pular descanso" },
    ],
    [ACTIONS_AFTER_BREAK]: [{ id: "start_focus", title: "Iniciar pomodoro" }],
};

export async function initNative() {
    if (!isNative) return;
    await StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    await StatusBar.setBackgroundColor({ color: "#fffafb" }).catch(() => {});
    await SplashScreen.hide().catch(() => {});
    // Android 8+: importância e som são definidos por canal
    // botões da notificação: abrem o app e entregam a ação (ver onNotificationAction)
    await LocalNotifications.registerActionTypes({
        types: Object.entries(ACTIONS).map(([id, actions]) => ({ id, actions })),
    }).catch(() => {});
    await LocalNotifications.createChannel({
        id: TIMER_CHANNEL, name: "Fim do ciclo", description: "Avisa quando o tempo acaba",
        importance: 4, visibility: 1, vibration: true,
    }).catch(() => {});
    await LocalNotifications.createChannel({
        id: INVITE_CHANNEL, name: "Lembretes", description: "Lembretes de foco, tarefas e sequência",
        importance: 3, visibility: 1, vibration: false,
    }).catch(() => {});
}

// A permissão é pedida em lib/notificationPermission.ts (com explicação ao usuário); aqui só se verifica.
async function hasNotificationPermission(): Promise<boolean> {
    const current = await LocalNotifications.checkPermissions();
    return current.display === "granted";
}

type Notice = { title: string; body: string };

type ScheduleOptions = {
    endsAt: number;
    endingMode: PomodoroMode; // fase que termina: define os botões da notificação
    end: Notice;
    invite?: Notice & { at: number };
    stage: number; // estágio do bichinho: define a imagem grande
    alarm: boolean; // fim de fase toca como alarme (só Android)
};

// Agenda o aviso de fim de fase e, opcionalmente, um convite para continuar caso nada seja iniciado.
export async function scheduleTimerEnd({ endsAt, endingMode, end, invite, alarm }: ScheduleOptions) {
    if (!isNative) {
        scheduleWebNotice({ tag: "end", ...end, at: endsAt });
        if (invite) scheduleWebNotice({ tag: "invite", ...invite });
        else cancelWebNotice("invite");
        return;
    }
    try {
        if (!(await hasNotificationPermission())) return;
        const actionTypeId = endingMode === "pomodoro" ? ACTIONS_AFTER_FOCUS : ACTIONS_AFTER_BREAK;
        const common = {
            actionTypeId,
            smallIcon: "ic_stat_notification",
            iconColor: "#cc4552",
        };
        await LocalNotifications.cancel({ notifications: [{ id: TIMER_NOTIFICATION_ID }, { id: INVITE_NOTIFICATION_ID }] });
        await TimerNotification.show({ title: RUNNING_TITLE[endingMode], body: "Toque para abrir o Pomyo", endsAt, color: themeAccent() }).catch(() => {});
        // se o alarme falhar (ou estiver desligado), vale a notificação comum
        let ringing = false;
        if (alarm) {
            ringing = await TimerNotification.scheduleAlarm({ at: endsAt, ...end, actions: ACTIONS[actionTypeId] })
                .then(() => true, () => false);
        } else {
            await TimerNotification.cancelAlarm().catch(() => {});
        }
        const notifications = [
                ...(ringing ? [] : [{
                    id: TIMER_NOTIFICATION_ID,
                    ...end,
                    ...common,
                    channelId: TIMER_CHANNEL,
                    isExactNotification: true,
                    schedule: { at: new Date(endsAt), allowWhileIdle: true },
                }]),
                ...(invite ? [{
                    id: INVITE_NOTIFICATION_ID,
                    title: invite.title,
                    body: invite.body,
                    ...common,
                    channelId: INVITE_CHANNEL,
                    isExactNotification: false,
                    schedule: { at: new Date(invite.at), allowWhileIdle: true },
                }] : []),
        ];
        if (notifications.length) await LocalNotifications.schedule({ notifications });
    } catch {
        /* notificação é um extra: falhar não deve quebrar o timer */
    }
}

// Toque num botão da notificação (inclusive o que abriu o app: o evento fica retido até haver ouvinte)
export function onNotificationAction(callback: (actionId: string) => void) {
    if (!isNative) return () => {};
    const handle = LocalNotifications.addListener("localNotificationActionPerformed", (e) => callback(e.actionId));
    const alarmHandle = TimerNotification.addListener("alarmAction", (e) => callback(e.actionId));
    return () => {
        void handle.then((h) => h.remove());
        void alarmHandle.then((h) => h.remove());
    };
}

export async function cancelTimerEnd() {
    if (!isNative) {
        cancelWebNotice("end");
        cancelWebNotice("invite");
        return;
    }
    await TimerNotification.hide().catch(() => {});
    await TimerNotification.cancelAlarm().catch(() => {});
    await LocalNotifications.cancel({
        notifications: [{ id: TIMER_NOTIFICATION_ID }, { id: INVITE_NOTIFICATION_ID }],
    }).catch(() => {});
}

// Cancela só o convite (ex.: o usuário voltou ao app)
export async function cancelInvite() {
    if (!isNative) {
        cancelWebNotice("invite");
        return;
    }
    await LocalNotifications.cancel({ notifications: [{ id: INVITE_NOTIFICATION_ID }] }).catch(() => {});
}

const WEB_HORIZON_MS = 24 * 60 * 60 * 1000;
let remindersQueue = Promise.resolve();

// Substitui todos os lembretes agendados; em fila para uma chamada não atropelar a outra
export function syncReminders(reminders: Reminder[]) {
    remindersQueue = remindersQueue.then(async () => {
        if (!isNative) {
            REMINDER_IDS.forEach((id) => cancelWebNotice(`reminder-${id}`));
            // no navegador só funciona com a aba aberta
            for (const { id, ...r } of reminders) {
                if (r.at - Date.now() < WEB_HORIZON_MS) scheduleWebNotice({ tag: `reminder-${id}`, ...r });
            }
            return;
        }
        await LocalNotifications.cancel({ notifications: REMINDER_IDS.map((id) => ({ id })) });
        if (!reminders.length) return;
        await LocalNotifications.schedule({
            notifications: reminders.map(({ at, ...r }) => ({
                ...r,
                smallIcon: "ic_stat_notification",
                iconColor: "#cc4552",
                channelId: INVITE_CHANNEL,
                isExactNotification: false,
                schedule: { at: new Date(at), allowWhileIdle: true },
            })),
        });
    }).catch(() => {});
    return remindersQueue;
}

export function setNativeKeepAwake(on: boolean) {
    if (isNative) void TimerNotification.keepAwake({ on }).catch(() => {});
}

export function hapticTap() {
    if (isNative) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    else navigator.vibrate?.(10);
}

export function hapticDone() {
    if (isNative) void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    else navigator.vibrate?.([200, 100, 200]);
}
