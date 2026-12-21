import styles from './tomato.module.css'
import type { PomodoroMode } from '../Timer/Timer';

type TomatoProps = {
    time: string;
    mode: PomodoroMode;
    secondsLeft: number;
    totalSeconds: number;
    isRunning?: boolean;
};

const RADIUS = 126;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const MODE_LABEL: Record<PomodoroMode, string> = {
    pomodoro: "foco",
    short: "pausa",
    long: "soneca",
};

// Tomatinho: corpo na cor do modo, anel que encolhe no sentido horário a partir do topo,
// folhinhas, rostinho e etiqueta do modo.
export const Tomato = ({ time, mode, secondsLeft, totalSeconds, isRunning = false }: TomatoProps) => {
    const remaining = totalSeconds > 0 ? Math.min(1, secondsLeft / totalSeconds) : 0;
    const arc = CIRCUMFERENCE * remaining;

    return (
        <div
            className={`${styles.tomatoWrapper} ${styles[mode]} ${isRunning ? styles.running : ''}`}
            role="timer"
            aria-label={`${MODE_LABEL[mode]}: ${time}`}
        >
            <svg viewBox="0 0 280 280" aria-hidden="true">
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
                    <circle className={styles.fruit} cx="140" cy="150" r="100" />
                    <ellipse cx="104" cy="112" rx="16" ry="24" fill="#fff" opacity="0.22" transform="rotate(-20 104 112)" />
                    {/* folhinhas */}
                    <path d="M140 54 C124 38 100 40 94 50 C108 60 126 62 140 54z" fill="#a9e3b8" />
                    <path d="M140 54 C156 38 180 40 186 50 C172 60 154 62 140 54z" fill="#a9e3b8" />
                    <path d="M140 56 C140 44 140 38 140 32" stroke="#4aa564" strokeWidth="7" strokeLinecap="round" fill="none" />
                    {/* rostinho */}
                    <g className={styles.eyes}>
                        <circle cx="112" cy="116" r="5" fill="#6b2a45" />
                        <circle cx="168" cy="116" r="5" fill="#6b2a45" />
                    </g>
                    <ellipse cx="98" cy="132" rx="11" ry="7" fill="#fbd5df" />
                    <ellipse cx="182" cy="132" rx="11" ry="7" fill="#fbd5df" />
                    <path d="M132 128 Q140 136 148 128" stroke="#6b2a45" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                </g>
            </svg>
            <span className={styles.span}>{time}</span>
            <span className={styles.label}>{MODE_LABEL[mode]}</span>
        </div>
    );
};
