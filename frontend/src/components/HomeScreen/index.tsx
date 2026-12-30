import { PetCare } from "../PetCare";
import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "./homescreen.module.css";
import card from "../Card/card.module.css";
import { Pomi } from "../Pomi";
import { Narrator } from "../Narrator";
import { worldPosition, worldUrl } from "../../lib/pomi/appearance";
import { ConfirmDiscard } from "../ConfirmDiscard";
import { HomeTasks } from "../HomeTasks";
import { IconPause, IconPlay, IconReset } from "../Icons";
import type { PomodoroMode } from "../Timer/Timer";
import { useHomeScreen } from "../../hooks/useHomeScreen";
import { useFloorAlign } from "../../hooks/useFloorAlign";

const MODES: PomodoroMode[] = ["pomodoro", "short", "long"];

export const HomeScreen = ({ active }: { active: boolean }) => {
    const { timer, look, scene, focusTodo, dialog, changeMode, reset, startLabel, petState, petStage, petLabel, onPet, petAway, awayMessage, speech } = useHomeScreen();
    const { stage: stageRef, image: imageRef } = useFloorAlign(active, scene, petAway);

    return (
        <div className={styles.home} hidden={!active}>
            <picture className={styles.background}>
                <source media="(orientation: portrait)" srcSet={worldUrl(scene, "tall")!} />
                <img ref={imageRef} src={worldUrl(scene)!} alt="" style={{ objectPosition: worldPosition(scene) }} />
            </picture>

            <div ref={stageRef} className={styles.stage}>
                {speech && <Narrator text={speech} className={styles.speech} />}
                {petAway ? (
                    <p className={styles.away}>{awayMessage}</p>
                ) : active && (
                    <Pomi
                        className={styles.pet}
                        state={petState}
                        stage={petStage}
                        look={look}
                        label={petLabel}
                        onPet={onPet}
                    />
                )}
            </div>

            <div className={styles.controls}>
            <PetCare stage={petStage} onPet={onPet} />
            <section className={styles.panel} aria-label="Cronômetro">
                <div className={styles.modes} role="tablist" aria-label="Modo do cronômetro">
                    {MODES.map((key) => (
                        <button key={key} type="button" role="tab" aria-selected={timer.mode === key}
                            onClick={() => changeMode(key)}>
                            {key === "pomodoro" ? "Foco" : key === "short" ? "Pausa curta" : "Pausa longa"}
                        </button>
                    ))}
                </div>

                <div className={styles.time} role="timer">{timer.formattedTime}</div>

                <div className={card.buttonGroup}>
                    <button type="button" className={`${card.btniniciar} ${styles.start}`} onClick={timer.toggle}>
                        {timer.isRunning ? <IconPause /> : <IconPlay />}
                        <span>{startLabel}</span>
                    </button>
                    <button type="button" className={card.btnreiniciar} onClick={reset} aria-label="Reiniciar">
                        <IconReset />
                    </button>
                </div>

                {focusTodo && (
                    <button type="button" className={card.chip + " " + styles.task} onClick={() => timer.setActiveTodoId(null)} aria-label="Tirar a tarefa do foco">
                        <PomyoIcon name="target" /> <span>{focusTodo.description}</span> <PomyoIcon name="close" />
                    </button>
                )}

                <div className={styles.cycle}>
                    {Array.from({ length: timer.cyclesUntilLong }, (_, i) => (
                        <span key={i} className={i < timer.cycle ? undefined : styles.off} aria-hidden><PomyoIcon name="tomato" /></span>
                    ))}
                    <span>{timer.cycle} de {timer.cyclesUntilLong} focos</span>
                </div>
            </section>

            </div>

            <HomeTasks />

            <ConfirmDiscard {...dialog} />
        </div>
    );
};
