import { PomyoIcon } from "../Icons/PomyoIcon";
import { useState } from "react";
import styles from "./onboarding.module.css";
import type { AgeGroup } from "../../data";
import { PRIVACY_URL, TERMS_URL } from "../../lib/legal";
import { PetPortrait } from "../Pomi/PetPortrait";
import { PET_NAME_MAX } from "../../lib/pet";

const SLIDES = [
    { icon: <PomyoIcon name="tomato" />, title: "Foque no que importa", text: "Ciclos de foco e descanso no método Pomodoro, com aviso quando o tempo acabar." },
    { icon: <PomyoIcon name="todo" />, title: "Organize suas tarefas", text: "Anote, conclua e acompanhe o que precisa ser feito no dia." },
    { icon: <PomyoIcon name="stats" />, title: "Veja seu progresso", text: "Acompanhe seus minutos de foco e sua sequência de dias." },
];

type Props = {
    blocked: boolean;
    onUnderAge: () => void;
    onFinish: (ageGroup: Exclude<AgeGroup, "under13">, petName: string) => void;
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
    const nameStep = step === SLIDES.length + 1;
    const last = step === SLIDES.length + 2;
    const [petName, setPetName] = useState("");

    if (blocked) {
        return (
            <div className={styles.screen} role="dialog" aria-modal="true" aria-label="Idade mínima">
                <div className={styles.content}>
                    <div className={styles.icon}><PomyoIcon name="pet" /></div>
                    <h1>Este app é para maiores de 13 anos</h1>
                    <p>Peça ajuda a um responsável para encontrar um app adequado para você.</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.screen} role="dialog" aria-modal="true" aria-label="Boas-vindas">
            {!last && !ageStep && !nameStep && (
                <button type="button" className={styles.skip} onClick={() => setStep(SLIDES.length)}>
                    Pular
                </button>
            )}

            <div className={styles.content}>
                {ageStep ? (
                    <>
                        <div className={styles.icon}><PomyoIcon name="calendar" /></div>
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
                ) : nameStep ? (
                    <>
                        <PetPortrait stage={0} size={150} />
                        <h1>Como vai se chamar o seu Pomyo?</h1>
                        <p>Ele cresce a cada pomodoro que você concluir.</p>
                        <input
                            type="text"
                            className={styles.nameInput}
                            maxLength={PET_NAME_MAX}
                            placeholder="Pomyo"
                            aria-label="Nome do seu Pomyo (opcional)"
                            enterKeyHint="next"
                            value={petName}
                            onChange={(e) => setPetName(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") setStep(step + 1); }}
                        />
                    </>
                ) : !last ? (
                    <>
                        <div className={styles.icon}>{step === 0 ? <PetPortrait stage={5} size={194} /> : SLIDES[step].icon}</div>
                        <h1>{SLIDES[step].title}</h1>
                        <p>{SLIDES[step].text}</p>
                    </>
                ) : (
                    <>
                        <div className={styles.icon}><PomyoIcon name="lock" /></div>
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
                    {Array.from({ length: SLIDES.length + 3 }, (_, i) => (
                        <span key={i} className={i === step ? styles.dotOn : styles.dot} />
                    ))}
                </div>
                {last ? (
                    <button
                        type="button"
                        className={styles.primary}
                        disabled={!accepted || !age}
                        onClick={() => age && onFinish(age, petName.trim())}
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
