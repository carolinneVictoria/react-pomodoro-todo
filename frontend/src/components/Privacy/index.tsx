import { PomyoIcon } from "../Icons/PomyoIcon";
import { useState } from "react";
import styles from "../Settings/settings.module.css";
import { DEFAULT_SETTINGS, sessionRepository, settingsRepository, todoRepository } from "../../data";
import { useAuth } from "../../hooks/useAuth";
import { usePro } from "../../hooks/usePro";
import { useAdsState } from "../../hooks/useAds";
import { openPrivacyOptions } from "../../lib/ads";
import { clearTimerState } from "../../lib/timerState";
import { exportUserData } from "../../lib/exportData";
import { CONTACT_EMAIL, PRIVACY_URL, TERMS_URL } from "../../lib/legal";

export const Privacy = () => {
    const { user, deleteAccount } = useAuth();
    const { isPro } = usePro();
    const { privacyOptionsRequired: adsPrivacy } = useAdsState();
    const privacyOptionsRequired = adsPrivacy && !isPro;
    const [message, setMessage] = useState("");

    const handleExport = async () => {
        try {
            await exportUserData();
            setMessage("Dados exportados.");
        } catch {
            setMessage("Não foi possível exportar os dados.");
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Apagar todas as tarefas, estatísticas e configurações deste aparelho? Esta ação não pode ser desfeita.")) return;
        await Promise.all([
            todoRepository.save([]),
            sessionRepository.clear(),
            settingsRepository.save(DEFAULT_SETTINGS),
        ]);
        clearTimerState();
        window.location.reload();
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm("Excluir sua conta e todos os dados na nuvem? Esta ação é permanente. Os dados deste aparelho não são apagados.")) return;
        try {
            await deleteAccount();
            setMessage("Conta excluída.");
        } catch {
            setMessage("Não foi possível excluir a conta. Tente novamente.");
        }
    };

    return (
        <div className={styles.form}>
            <h2><PomyoIcon name="lock" /> Privacidade e dados</h2>
            <p className={styles.hint}>
                Sem conta, seus dados (tarefas, estatísticas e configurações) ficam apenas neste aparelho.
            </p>

            {privacyOptionsRequired && (
                <button type="button" onClick={() => void openPrivacyOptions()}>
                    Gerenciar consentimento de anúncios
                </button>
            )}
            <button type="button" onClick={handleExport}>Exportar meus dados (JSON)</button>
            <button type="button" className={styles.danger} onClick={handleDelete}>
                Apagar dados deste aparelho
            </button>
            {user && (
                <button type="button" className={styles.danger} onClick={handleDeleteAccount}>
                    Excluir minha conta e dados na nuvem
                </button>
            )}
            {message && <p className={styles.ok} role="status">{message}</p>}

            <p className={styles.hint}>
                <a href={PRIVACY_URL} target="_blank" rel="noreferrer">Política de Privacidade</a>
                {" · "}
                <a href={TERMS_URL} target="_blank" rel="noreferrer">Termos de Uso</a>
            </p>
            <p className={styles.hint}>Dúvidas sobre seus dados: {CONTACT_EMAIL}</p>
        </div>
    );
};
