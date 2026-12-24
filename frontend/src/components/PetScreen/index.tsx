import { useEffect, useState } from "react";
import styles from "../Settings/settings.module.css";
import pet from "./petscreen.module.css";
import { PetPortrait } from "../Pet";
import { PetCustomizer } from "../PetCustomizer";
import Dialog from "../Dialog";
import { IconHanger } from "../Icons";
import { usePetLook } from "../../hooks/usePetLook";
import { isUnlocked, withItem, type LookItem } from "../../lib/petLook";
import { useSettings } from "../../hooks/useSettings";
import { useTimer } from "../../hooks/useTimer";
import { STAGES, petDisplayName, petProgress } from "../../lib/pet";

export const PetScreen = () => {
    const { petName } = useSettings();
    const { totalPomodoros } = useTimer();
    const { stage, next, remaining, pct } = petProgress(totalPomodoros);
    const name = petDisplayName(petName);

    const { look, saved: savedLook, context, apply } = usePetLook();
    const [picked, setPicked] = useState<LookItem | null>(null);
    const [customizing, setCustomizing] = useState(false);
    const closeCustomizer = () => {
        setCustomizing(false);
        setPicked(null); // a prévia de item bloqueado não sobrevive ao fechamento
    };
    // assinou (ou completou os pomodoros) durante a prévia: o item passa a valer
    const earned = picked && isUnlocked(picked, context) ? picked : null;
    const preview = earned ? null : picked;
    useEffect(() => {
        if (earned && savedLook[earned.category] !== earned.id) apply(earned);
    });

    return (
        <>
        <div className={`${styles.form} ${pet.screen}`}>
            <button type="button" className={pet.customize} onClick={() => setCustomizing(true)} aria-label="Personalizar">
                <IconHanger />
            </button>
            <div className={pet.portrait}>
                <PetPortrait stage={stage} size={170} look={look} />
            </div>
            <h2 className={pet.name}>{name}</h2>
            <p className={styles.hint}>{STAGES[stage].name} · {totalPomodoros} {totalPomodoros === 1 ? "pomodoro" : "pomodoros"}</p>

            <div>
                <div className={pet.bar} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div style={{ width: `${pct}%` }} />
                </div>
                <small className={pet.small}>
                    {next ? `${remaining === 1 ? "Falta" : "Faltam"} ${remaining} ${remaining === 1 ? "pomodoro" : "pomodoros"} para virar ${next.name}` : "Chegou ao tamanho máximo! 🎉"}
                </small>
            </div>

            <h3 className={pet.small}>Estágios</h3>
            <ol className={pet.stages}>
                {STAGES.map((s, i) => (
                    <li key={s.name} className={i <= stage ? pet.reached : ""}>
                        <span>{i <= stage ? s.name : "???"}</span>
                        <small>{s.min === 0 ? "início" : `${s.min} pomodoros`}</small>
                    </li>
                ))}
            </ol>
        </div>

        {/* fora do .form: os estilos dele alterariam o botão de fechar */}
        <Dialog isOpen={customizing} onClose={closeCustomizer} className={pet.sheet}>
            <div className={`${styles.form} ${pet.sheetContent}`}>
                <div className={pet.sheetPreview}>
                    <PetPortrait stage={stage} size={150} look={preview ? withItem(look, preview) : look} />
                </div>
                <PetCustomizer stage={stage} preview={preview} onPreview={setPicked} />
                <button type="button" className={pet.done} onClick={closeCustomizer}>Pronto</button>
            </div>
        </Dialog>
        </>
    );
};
