import { PomyoIcon, BenefitIcon } from "../Icons/PomyoIcon";
import { Browser } from "@capacitor/browser";
import styles from "./proscreen.module.css";
import { BENEFITS } from "../../lib/proBenefits";
import { usePro } from "../../hooks/usePro";
import { MANAGE_SUBSCRIPTIONS_URL } from "../../lib/purchases";

const PLAN_NAMES: Record<string, string> = { pro_monthly: "Mensal", pro_yearly: "Anual", pro_lifetime: "Vitalício" };

export const ProScreen = () => {
    const { isPro, available, activeProductId, expiresAt, willRenew, openPaywall } = usePro();

    const date = expiresAt ? new Date(expiresAt).toLocaleDateString("pt-BR") : null;
    const plan = activeProductId ? PLAN_NAMES[activeProductId.split(":")[0]] : null;

    return (
        <div className={styles.pro}>
            <div className={styles.hero}>
                <span className={styles.emoji} aria-hidden><PomyoIcon name="star" /></span>
                <h2>{isPro ? "Você é Pomyo Pro" : "Pomyo Pro"}</h2>
                <p>{isPro ? "Obrigado por apoiar o app!" : "Mais foco, mais controle, sem anúncios."}</p>
            </div>

            {isPro && (
                <div className={styles.status}>
                    <strong>{plan ? `Plano ${plan}` : "Plano ativo"}</strong>
                    <span>
                        {date ? (willRenew ? `Renova em ${date}` : `Acesso até ${date} (não renova)`) : "Acesso vitalício, sem renovação"}
                    </span>
                </div>
            )}

            <ul className={styles.list}>
                {BENEFITS.map((b) => (
                    <li key={b.title}>
                        <span className={styles.icon} aria-hidden><BenefitIcon id={b.icon} /></span>
                        <div>
                            <strong>{b.title}{b.soon && <span className={styles.badge}>em breve</span>}</strong>
                            <span>{b.desc}</span>
                        </div>
                    </li>
                ))}
            </ul>

            {isPro ? (
                <button type="button" className={styles.secondary} onClick={() => void Browser.open({ url: MANAGE_SUBSCRIPTIONS_URL })}>
                    Gerenciar assinatura
                </button>
            ) : (
                <>
                    <button type="button" className={styles.cta} onClick={openPaywall}>Ver planos</button>
                    {!available && <p className={styles.note}>Compras disponíveis no app Android.</p>}
                </>
            )}
        </div>
    );
};
