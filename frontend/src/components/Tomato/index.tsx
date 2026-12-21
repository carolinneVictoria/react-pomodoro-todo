import styles from './tomato.module.css'
import type { PomodoroMode } from '../Timer/Timer';
import { PetBody } from '../Pet';

type TomatoProps = {
    time: string;
    mode: PomodoroMode;
    secondsLeft: number;
    totalSeconds: number;
    isRunning?: boolean;
    stage?: number;
};

// anel maior que o corpo (r≈96) para o cabo e as folhas não ficarem colados nele
const RADIUS = 134;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const MODE_LABEL: Record<PomodoroMode, string> = {
    pomodoro: "foco",
    short: "pausa",
    long: "soneca",
};

// Tomatinho: corpo na cor do modo, anel que encolhe no sentido horário a partir do topo,
// folhinhas, rostinho e etiqueta do modo.
export const Tomato = ({ time, mode, secondsLeft, totalSeconds, isRunning = false, stage = 5 }: TomatoProps) => {
    const remaining = totalSeconds > 0 ? Math.min(1, secondsLeft / totalSeconds) : 0;
    const arc = CIRCUMFERENCE * remaining;

    return (
        <div
            className={`${styles.tomatoWrapper} ${styles[mode]} ${isRunning ? styles.running : ''} ${stage <= 2 ? styles.small : ''}`}
            role="timer"
            aria-label={`${MODE_LABEL[mode]}: ${time}`}
        >
            <svg viewBox="-10 -10 300 300" aria-hidden="true">
                <circle className={styles.track} cx="140" cy="140" r={RADIUS} />
                <circle
                    className={styles.ring}
                    cx="140"
                    cy="140"
                    r={RADIUS}
                    strokeDasharray={`${arc} ${CIRCUMFERENCE}`}
                    strokeDashoffset={-(CIRCUMFERENCE - arc)}
                    transform="rotate(-90 140 140)"
                />
                <g className={styles.body}>
                  {/* leva o centro do fruto (140,150) para o centro do anel (140,140) */}
                  <g transform="translate(140 140) scale(0.96) translate(-140 -150)">
                    {/* bichinhos pequenos sobem para o tempo ficar embaixo, sem cobrir o rosto */}
                    <g transform={stage <= 2 ? "translate(0 -34)" : undefined}>
                        <PetBody stage={stage} />
                    </g>
                  </g>
                </g>
            </svg>
            <span className={styles.span}>{time}</span>
            <span className={styles.label}>{MODE_LABEL[mode]}</span>
        </div>
    );
};
