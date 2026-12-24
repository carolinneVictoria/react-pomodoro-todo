// Avisos no navegador: só funcionam com a aba aberta (mesmo em segundo plano).
// O Chrome no Android exige service worker, por isso fica de fora.
export const webNotificationsSupported =
    typeof window !== "undefined" && "Notification" in window && !/Android/i.test(navigator.userAgent);

type WebNotice = { tag: "end" | "invite"; title: string; body: string; at: number };

const pending = new Map<WebNotice["tag"], { id: number; at: number; show: () => void }>();

export function cancelWebNotice(tag: WebNotice["tag"]) {
    window.clearTimeout(pending.get(tag)?.id);
    pending.delete(tag);
}

export function scheduleWebNotice({ tag, title, body, at }: WebNotice) {
    if (!webNotificationsSupported || Notification.permission !== "granted") return;
    // aviso já vencido e ainda não exibido (timer atrasado): mostra antes de substituir
    const previous = pending.get(tag);
    if (previous && previous.at <= Date.now()) previous.show();
    cancelWebNotice(tag);
    const show = () => {
        pending.delete(tag);
        const notification = new Notification(title, { body, tag });
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
    };
    pending.set(tag, { id: window.setTimeout(show, at - Date.now()), at, show });
}
