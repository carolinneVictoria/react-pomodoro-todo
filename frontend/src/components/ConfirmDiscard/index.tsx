import Dialog from "../Dialog";
import styles from "../Settings/settings.module.css";

type Props = { isOpen: boolean; onConfirm: () => void; onCancel: () => void };

export const ConfirmDiscard = ({ isOpen, onConfirm, onCancel }: Props) => (
    <Dialog isOpen={isOpen} onClose={onCancel}>
        <div className={styles.form} style={{ textAlign: "center", alignItems: "center" }}>
            <h2>Descartar este foco?</h2>
            <p className={styles.hint}>O progresso deste pomodoro será perdido.</p>
            <button type="button" onClick={onCancel}>Continuar focando</button>
            <button type="button" className={styles.danger} onClick={onConfirm}>Descartar</button>
        </div>
    </Dialog>
);
