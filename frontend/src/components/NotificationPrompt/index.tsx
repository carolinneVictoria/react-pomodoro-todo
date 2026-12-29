import { PomyoIcon } from "../Icons/PomyoIcon";
import Dialog from "../Dialog";
import styles from "../Settings/settings.module.css";
import {
    closeNotificationPrompt, requestNotificationPermission, useNotificationPermission,
} from "../../lib/notificationPermission";
import { isNative } from "../../lib/native";

// Explica por que o app quer enviar notificações, antes do pedido do sistema
export const NotificationPrompt = () => {
    const { promptOpen } = useNotificationPermission();

    return (
        <Dialog isOpen={promptOpen} onClose={closeNotificationPrompt}>
            <div className={styles.form} style={{ textAlign: "center", alignItems: "center" }}>
                <span aria-hidden style={{ fontSize: "2.5rem" }}><PomyoIcon name="bell" /></span>
                <h2>Quer ser avisado quando o tempo acabar?</h2>
                <p className={styles.hint}>
                    {isNative
                        ? "O cronômetro segue contando com o app fechado ou a tela apagada, e a notificação é o jeito de avisar quando o pomodoro termina."
                        : "A notificação avisa quando o pomodoro termina, mesmo com você em outra aba. Deixe esta aba aberta."}{" "}
                    Você pode mudar isso depois em Preferências.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        closeNotificationPrompt();
                        void requestNotificationPermission();
                    }}
                >
                    Ativar avisos
                </button>
                <button type="button" className={styles.danger} onClick={closeNotificationPrompt}>
                    Agora não
                </button>
            </div>
        </Dialog>
    );
};
