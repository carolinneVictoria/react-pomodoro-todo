import styles from "../Settings/settings.module.css";
import pet from "./petscreen.module.css";
import { PetPortrait } from "../Pet";
import { useSettings } from "../../hooks/useSettings";
import { useTimer } from "../../hooks/useTimer";
import { STAGES, petDisplayName, petProgress } from "../../lib/pet";

export const PetScreen = () => {
    const { petName } = useSettings();
    const { totalPomodoros } = useTimer();
    const { stage, next, remaining, pct } = petProgress(totalPomodoros);
    const name = petDisplayName(petName);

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
