import { useState } from "react";
import styles from "../Settings/settings.module.css";
import { useAuth } from "../../hooks/useAuth";
import { CONTACT_EMAIL } from "../../lib/legal";

const PATH = "/excluir-conta";

// Página pública exigida pela Play Store: permite excluir a conta sem abrir o app.
export const DeleteAccountPage = () => {
    const { available, loading, user, signInWithEmail, deleteAccount } = useAuth();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    const wrap = (children: React.ReactNode) => (
        <main style={{ maxWidth: 480, margin: "0 auto", padding: "32px 20px" }}>
            <div className={styles.form}>
                <h2>Excluir minha conta</h2>
                <p className={styles.hint}>
                    Apaga permanentemente sua conta e os dados sincronizados na nuvem (tarefas, configurações e sessões de foco).
                    Dados salvos apenas no seu aparelho não são afetados: use a opção "Apagar dados deste aparelho" no app.
                </p>
                {children}
                <p className={styles.hint}>Dúvidas: {CONTACT_EMAIL}</p>
            </div>
        </main>
    );

    if (!available) return wrap(<p className={styles.hint}>Serviço indisponível no momento.</p>);
    if (loading) return null;

    if (!user) {
        return wrap(
            <form
                className={styles.form}
                onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                        await signInWithEmail(email.trim(), PATH);
                        setMessage("Enviamos um link de confirmação para o seu e-mail.");
                    } catch {
                        setMessage("Não foi possível enviar o link. Tente novamente.");
                    }
                }}
            >
                <label>
                    E-mail da conta
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <button type="submit">Enviar link de confirmação</button>
                {message && <p className={styles.ok} role="status">{message}</p>}
            </form>
        );
    }

    return wrap(
        <>
            <p className={styles.hint}>Conta: {user.email}</p>
            <button
                type="button"
                className={styles.danger}
                onClick={async () => {
                    if (!window.confirm("Excluir a conta e todos os dados na nuvem? Esta ação é permanente.")) return;
                    try {
                        await deleteAccount();
                        setMessage("Conta excluída.");
                    } catch {
                        setMessage("Não foi possível excluir a conta. Tente novamente.");
                    }
                }}
            >
                Excluir minha conta
            </button>
            {message && <p className={styles.ok} role="status">{message}</p>}
        </>
    );
};
