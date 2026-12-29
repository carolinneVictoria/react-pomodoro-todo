import styles from "./homescreen.module.css";
import card from "../Card/card.module.css";
import { Pomi } from "../Pomi";
import { worldUrl } from "../Pomi/appearance";
import { ConfirmDiscard } from "../ConfirmDiscard";
import { IconPause, IconPlay, IconReset } from "../Icons";
import type { PomodoroMode } from "../Timer/Timer";
import { useTimer } from "../../hooks/useTimer";
import { useTodo } from "../../hooks/useTodo";
import { useSettings } from "../../hooks/useSettings";
import { usePetLook } from "../../hooks/usePetLook";
import { useDiscardGuard } from "../../hooks/useDiscardGuard";
import { hapticTap } from "../../lib/native";
import { petDisplayName, stageIndex } from "../../lib/pet";

const MODES: PomodoroMode[] = ["pomodoro", "short", "long"];
const POMI_STATE = { pomodoro: "focus", short: "shortBreak", long: "longBreak" } as const;

export const HomeScreen = ({ active }: { active: boolean }) => {
    const timer = useTimer();
    const { guard, dialog } = useDiscardGuard();
    const { todos } = useTodo();
    const { petName, vibration } = useSettings();
    const { look } = usePetLook();
    const focusTodo = todos.find((t) => t.id === timer.activeTodoId);
    const started = timer.secondsLeft < timer.totalSeconds;
    // sem cenário escolhido, a tela de início usa o jardim
    const scene = look.scene === "none" ? "garden" : look.scene;

    return (
        <div className={styles.home} hidden={!active}>
            <picture className={styles.background}>
                <source media="(orientation: portrait)" srcSet={worldUrl(scene, "tall")!} />
                <img src={worldUrl(scene)!} alt="" />
            </picture>

            <div className={styles.stage}>
                <Pomi
                    className={styles.pet}
                    size={900}
                    state={timer.isRunning ? POMI_STATE[timer.mode] : "idle"}
                    stage={stageIndex(timer.totalPomodoros)}
                    look={look}
                    celebrateKey={timer.totalPomodoros}
                    label={`Fazer carinho em ${petDisplayName(petName)}`}
                    onPet={() => { if (vibration) hapticTap(); }}
                />
            </div>

            <section className={styles.panel} aria-label="Cronômetro">
                <div className={styles.modes} role="tablist" aria-label="Modo do cronômetro">
                    {MODES.map((key) => (
                        <button key={key} type="button" role="tab" aria-selected={timer.mode === key}
                            onClick={() => { if (key !== timer.mode) guard(() => timer.changeMode(key)); }}>
                            {timer.modes[key].label}
                        </button>
                    ))}
                </div>

                <div className={styles.time} role="timer">{timer.formattedTime}</div>

                <div className={card.buttonGroup}>
                    <button type="button" className={`${card.btniniciar} ${styles.start}`} onClick={timer.toggle}>
                        {timer.isRunning ? <IconPause /> : <IconPlay />}
                        <span>{timer.isRunning ? "Pausar" : started ? "Continuar" : "Iniciar"}</span>
                    </button>
                    <button type="button" className={card.btnreiniciar} onClick={() => guard(timer.reset)} aria-label="Reiniciar">
                        <IconReset />
                    </button>
                </div>

                {focusTodo && (
                    <button type="button" className={card.chip} onClick={() => timer.setActiveTodoId(null)} aria-label="Tirar a tarefa do foco">
                        🎯 {focusTodo.description.slice(0, 40)} ✕
                    </button>
                )}

                <div className={styles.cycle}>
                    {Array.from({ length: timer.cyclesUntilLong }, (_, i) => (
                        <span key={i} className={i < timer.cycle ? undefined : styles.off} aria-hidden>🍅</span>
                    ))}
                    <span>{timer.cycle} de {timer.cyclesUntilLong} focos</span>
                </div>
            </section>

            <ConfirmDiscard {...dialog} />
        </div>
    );
};
