import { useState } from "react";
import styles from "../Settings/settings.module.css";
import pet from "./petscreen.module.css";
import { PetPortrait } from "../Pet";
import { useSettings } from "../../hooks/useSettings";
import { useTimer } from "../../hooks/useTimer";
import { PET_NAME_MAX, STAGES, petDisplayName, petProgress } from "../../lib/pet";

export const PetScreen = () => {
    const { petName, update } = useSettings();
    const { totalPomodoros } = useTimer();
    const [draft, setDraft] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);
    const { stage, next, remaining, pct } = petProgress(totalPomodoros);
    const name = petDisplayName(petName);

    const commit = () => {
        if (draft === null) return;
        update({ petName: draft.trim().slice(0, PET_NAME_MAX) });
        setDraft(null);
        setSaved(true);
    };

    return (
        <div className={`${styles.form} ${pet.screen}`}>
            <div className={pet.portrait}>
                <PetPortrait stage={stage} size={170} />
            </div>
            <h2 className={pet.name}>{name}</h2>
            <p className={styles.hint}>{STAGES[stage].name} · {totalPomodoros} {totalPomodoros === 1 ? "pomodoro" : "pomodoros"}</p>

            <div>
                <div className={pet.bar} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div style={{ width: `${pct}%` }} />
                </div>
                <small className={pet.small}>
                    {next ? `Faltam ${remaining} ${remaining === 1 ? "pomodoro" : "pomodoros"} para virar ${next.name}` : "Chegou ao tamanho máximo! 🎉"}
                </small>
            </div>

            <form
                className={styles.form}
                onSubmit={(e) => {
                    e.preventDefault();
                    commit();
                }}
            >
                <label>
                    Nome do seu bichinho
                    <input
                        type="text"
                        maxLength={PET_NAME_MAX}
                        placeholder="Tomatinho"
                        value={draft ?? petName}
                        onChange={(e) => {
                            setSaved(false);
                            setDraft(e.target.value);
                        }}
                        onBlur={commit}
                    />
                </label>
                <button type="submit">Salvar nome</button>
                {saved && <p className={styles.ok} role="status">Prontinho! 🍅</p>}
            </form>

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
    );
};
