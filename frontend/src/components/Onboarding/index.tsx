import { useState } from "react";
import styles from "./onboarding.module.css";
import type { AgeGroup } from "../../data";
import { PRIVACY_URL, TERMS_URL } from "../../lib/legal";

const SLIDES = [
    { icon: "🍅", title: "Foque no que importa", text: "Ciclos de foco e descanso no método Pomodoro, com aviso quando o tempo acabar." },
    { icon: "📝", title: "Organize suas tarefas", text: "Anote, conclua e acompanhe o que precisa ser feito no dia." },
    { icon: "📊", title: "Veja seu progresso", text: "Acompanhe seus minutos de foco e sua sequência de dias." },
];

type Props = {
    blocked: boolean;
    onUnderAge: () => void;
    onFinish: (ageGroup: Exclude<AgeGroup, "under13">) => void;
};

const AGE_OPTIONS: { key: AgeGroup; label: string }[] = [
    { key: "under13", label: "Menos de 13 anos" },
    { key: "teen", label: "13 a 17 anos" },
    { key: "adult", label: "18 anos ou mais" },
];

export const Onboarding = ({ blocked, onUnderAge, onFinish }: Props) => {
    const [step, setStep] = useState(0);
    const [accepted, setAccepted] = useState(false);
    const [age, setAge] = useState<Exclude<AgeGroup, "under13"> | null>(null);
    const ageStep = step === SLIDES.length;
    const last = step === SLIDES.length + 1;

    if (blocked) {
        return (
            <div className={styles.screen} role="dialog" aria-modal="true" aria-label="Idade mínima">
                <div className={styles.content}>
                    <div className={styles.icon}>🙏</div>
                    <h1>Este app é para maiores de 13 anos</h1>
                    <p>Peça ajuda a um responsável para encontrar um app adequado para você.</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.screen} role="dialog" aria-modal="true" aria-label="Boas-vindas">
            {!last && !ageStep && (
                <button type="button" className={styles.skip} onClick={() => setStep(SLIDES.length)}>
                    Pular
                </button>
            )}

            <div className={styles.content}>
                {ageStep ? (
                    <>
                        <div className={styles.icon}>🎂</div>
                        <h1>Qual a sua idade?</h1>
                        <p>Usamos isso apenas para adequar anúncios e termos. Não guardamos a data de nascimento.</p>
                        <div className={styles.options}>
                            {AGE_OPTIONS.map((o) => (
                                <button
                                    key={o.key}
                                    type="button"
                                    className={age === o.key ? styles.optionOn : styles.option}
                                    onClick={() => {
                                        if (o.key === "under13") return onUnderAge();
                                        setAge(o.key);
                                    }}
                                >
                                    {o.label}
                                </button>
                            ))}
                        </div>
                    </>
                ) : !last ? (
                    <>
                        <div className={styles.icon}>{SLIDES[step].icon}</div>
                        <h1>{SLIDES[step].title}</h1>
                        <p>{SLIDES[step].text}</p>
                    </>
                ) : (
                    <>
                        <div className={styles.icon}>🔒</div>
                        <h1>Sua privacidade</h1>
                        <p>
                            Sem criar conta, seus dados ficam apenas neste aparelho.
                        </p>
                        <label className={styles.terms}>
                            <input
                                type="checkbox"
                                checked={accepted}
                                onChange={(e) => setAccepted(e.target.checked)}
                            />
                            <span>
                                {age === "teen" && "Tenho autorização do meu responsável. "}
                                Li e aceito os{" "}
                                <a href={TERMS_URL} target="_blank" rel="noreferrer">Termos de Uso</a> e a{" "}
                                <a href={PRIVACY_URL} target="_blank" rel="noreferrer">Política de Privacidade</a>.
                            </span>
                        </label>
                    </>
                )}
            </div>

            <div className={styles.footer}>
                <div className={styles.dots} aria-hidden>
                    {Array.from({ length: SLIDES.length + 2 }, (_, i) => (
                        <span key={i} className={i === step ? styles.dotOn : styles.dot} />
                    ))}
                </div>
                {last ? (
                    <button
                        type="button"
                        className={styles.primary}
                        disabled={!accepted || !age}
                        onClick={() => age && onFinish(age)}
                    >
                        Começar
                    </button>
                ) : (
                    <button
                        type="button"
                        className={styles.primary}
                        disabled={ageStep && !age}
                        onClick={() => setStep(step + 1)}
                    >
                        Próximo
                    </button>
                )}
            </div>
        </div>
    );
};
