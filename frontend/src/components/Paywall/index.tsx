import { PomyoIcon, BenefitIcon } from "../Icons/PomyoIcon";
import { useState } from "react";
import { Browser } from "@capacitor/browser";
import type { PurchasesPackage } from "@revenuecat/purchases-capacitor";
import Dialog from "../Dialog";
import styles from "./paywall.module.css";
import { usePro } from "../../hooks/usePro";
import { MANAGE_SUBSCRIPTIONS_URL } from "../../lib/purchases";
import { TERMS_URL } from "../../lib/legal";
import { BENEFITS } from "../../lib/proBenefits";

const ORDER = ["ANNUAL", "MONTHLY", "LIFETIME"];
const LABEL: Record<string, { title: string; note: string }> = {
    ANNUAL: { title: "Anual", note: "7 dias grátis, depois renova todo ano" },
    MONTHLY: { title: "Mensal", note: "Renova todo mês" },
    LIFETIME: { title: "Vitalício", note: "Pagamento único, sem renovação" },
};

export const Paywall = () => {
    const { paywallOpen, closePaywall, available, isPro, packages, purchase, restore } = usePro();
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");

    const sorted = [...packages].sort((a, b) => ORDER.indexOf(a.packageType) - ORDER.indexOf(b.packageType));

    const buy = async (p: PurchasesPackage) => {
        setBusy(true);
        setMessage("");
        const result = await purchase(p);
        setBusy(false);
        if (result === "ok") closePaywall();
        else if (result === "error") setMessage("Não foi possível concluir a compra. Tente novamente.");
    };

    const doRestore = async () => {
        setBusy(true);
        const ok = await restore();
        setBusy(false);
        setMessage(ok ? "Compra restaurada!" : "Nenhuma compra encontrada nesta conta Google Play.");
        if (ok) closePaywall();
    };

    return (
        <Dialog isOpen={paywallOpen} onClose={closePaywall}>
            <div className={styles.paywall}>
                <h2><PomyoIcon name="star" /> Pomyo Pro</h2>
                <ul className={styles.benefits}>
                    {BENEFITS.map((b) => (
                        <li key={b.title}><BenefitIcon id={b.icon} /> {b.title}{b.soon && <em className={styles.soon}> (em breve)</em>}</li>
                    ))}
                </ul>

                {!available ? (
                    <p className={styles.soon}>Disponível no app Android do Pomyo.</p>
                ) : isPro ? (
                    <p className={styles.msg}>Você já é Pro. Obrigado! <PomyoIcon name="tomato" /></p>
                ) : sorted.length === 0 ? (
                    <p className={styles.soon}>Carregando planos… verifique sua conexão.</p>
                ) : (
                    <div className={styles.plans}>
                        {sorted.map((p) => {
                            const label = LABEL[p.packageType] ?? { title: p.product.title, note: "" };
                            return (
                                <button
                                    key={p.identifier}
                                    type="button"
                                    disabled={busy}
                                    className={`${styles.plan} ${p.packageType === "ANNUAL" ? styles.best : ""}`}
                                    onClick={() => void buy(p)}
                                >
                                    <span><strong>{label.title}</strong><small>{label.note}</small></span>
                                    <span className={styles.price}>{p.product.priceString}</span>
                                </button>
                            );
                        })}
                    </div>
                )}

                {message && <p className={styles.msg} role="status">{message}</p>}

                {available && (
                    <>
                        <button type="button" className={styles.link} disabled={busy} onClick={() => void doRestore()}>
                            Restaurar compras
                        </button>
                        <button type="button" className={styles.link} onClick={() => void Browser.open({ url: MANAGE_SUBSCRIPTIONS_URL })}>
                            Gerenciar assinatura
                        </button>
                    </>
                )}
                <p className={styles.legal}>
                    As assinaturas são cobradas na sua conta Google Play e renovam automaticamente até serem
                    canceladas, a qualquer momento, em Play Store → Pagamentos e assinaturas → Assinaturas.
                    O cancelamento vale a partir do fim do período já pago. Mais detalhes nos{" "}
                    <a href={TERMS_URL} target="_blank" rel="noreferrer">Termos de Uso</a>.
                </p>
            </div>
        </Dialog>
    );
};
