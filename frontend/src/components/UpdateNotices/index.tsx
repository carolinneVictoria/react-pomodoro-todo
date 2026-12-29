import { PomyoIcon } from "../Icons/PomyoIcon";
import { useEffect, useState } from "react";
import Dialog from "../Dialog";
import styles from "../Settings/settings.module.css";
import { findUpdate, type Update } from "../../lib/appUpdate";
import { CURRENT_VERSION, RELEASES } from "../../lib/releaseNotes";

const SEEN_KEY = "release:seen";

// novidades publicadas depois da última versão que este aparelho viu
function unseenNotes() {
    const seen = Number(localStorage.getItem(SEEN_KEY)) || CURRENT_VERSION - 1;
    return RELEASES.filter((r) => r.version > seen).flatMap((r) => r.notes);
}

type Props = {
    onboarded: boolean;
    busy: boolean; // cronômetro rodando: não interrompe o foco
};

export const UpdateNotices = ({ onboarded, busy }: Props) => {
    const [update, setUpdate] = useState<Update | null>(null);
    const [notes, setNotes] = useState(unseenNotes);

    // quem está instalando agora não precisa ver "o que há de novo"
    if (!onboarded && notes.length > 0) setNotes([]);
    useEffect(() => {
        if (!onboarded) localStorage.setItem(SEEN_KEY, String(CURRENT_VERSION));
    }, [onboarded]);

    useEffect(() => {
        let alive = true;
        const check = () => {
            if (document.visibilityState !== "visible") return;
            void findUpdate().then((found) => {
                if (alive && found) setUpdate(found);
            });
        };
        check();
        document.addEventListener("visibilitychange", check);
        return () => {
            alive = false;
            document.removeEventListener("visibilitychange", check);
        };
    }, []);

    // "Depois": não insiste de novo até o app ser reaberto
    const [dismissed, setDismissed] = useState(false);

    const closeNotes = () => {
        localStorage.setItem(SEEN_KEY, String(CURRENT_VERSION));
        setNotes([]);
    };

    const showNotes = onboarded && !busy && notes.length > 0;
    const showUpdate = onboarded && !busy && !showNotes && !dismissed && update !== null;
    // o Dialog avisa ao fechar mesmo quando fechado pelo código: só registra se estava visível
    return (
        <>
            <Dialog isOpen={showNotes} onClose={() => { if (showNotes) closeNotes(); }}>
                <div className={styles.form}>
                    <h2><PomyoIcon name="sparkle" /> O que há de novo</h2>
                    <ul style={{ paddingLeft: 20 }}>
                        {notes.map((note) => <li key={note}>{note}</li>)}
                    </ul>
                    <button type="button" onClick={closeNotes}>Entendi</button>
                </div>
            </Dialog>

            <Dialog isOpen={showUpdate} onClose={() => { if (showUpdate) setDismissed(true); }}>
                <div className={styles.form} style={{ textAlign: "center", alignItems: "center" }}>
                    <h2><PomyoIcon name="tomato" /> Nova versão disponível</h2>
                    <p className={styles.hint}>Atualize para receber as novidades e correções.</p>
                    <button type="button" onClick={() => update?.apply()}>Atualizar</button>
                    <button type="button" className={styles.danger} onClick={() => setDismissed(true)}>Depois</button>
                </div>
            </Dialog>
        </>
    );
};
