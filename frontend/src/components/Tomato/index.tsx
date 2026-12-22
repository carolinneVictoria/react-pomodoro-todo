import { useEffect, useRef, useState } from 'react';
import styles from './tomato.module.css'
import type { PomodoroMode } from '../Timer/Timer';
import { PetBody } from '../Pet';
import { useSettings } from '../../hooks/useSettings';
import { hapticTap } from '../../lib/native';
import { STAGES, petDisplayName } from '../../lib/pet';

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

    // carinho: ao tocar, o bichinho se espreme, fica feliz e solta corações
    const { petName, vibration } = useSettings();
    const [pets, setPets] = useState(0); // muda a cada toque (reinicia a animação)
    const [happy, setHappy] = useState(false);
    const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);
    const nextId = useRef(0);
    const happyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(happyTimer.current), []);

    const pet = () => {
        if (vibration) hapticTap();
        setPets((n) => n + 1);
        setHappy(true);
        clearTimeout(happyTimer.current);
        happyTimer.current = setTimeout(() => setHappy(false), 1400);
        const id = nextId.current++;
        setHearts((h) => [...h.slice(-5), { id, x: Math.round((Math.random() - 0.5) * 90) }]);
        setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 1300);
    };

    return (
        <div
            className={`${styles.tomatoWrapper} ${styles[mode]} ${isRunning ? styles.running : ''} ${stage <= 2 ? styles.small : ''} ${stage === 3 || stage === 4 ? styles.light : ''}`}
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
                    <g transform={STAGES[stage].lift ? `translate(0 -${STAGES[stage].lift})` : undefined}>
                        <g key={pets} className={pets > 0 ? styles.petted : undefined}>
                            <PetBody stage={stage} happy={happy} />
                        </g>
                    </g>
                  </g>
                </g>
            </svg>
            <button
                type="button"
                className={styles.petButton}
                onClick={pet}
                aria-label={`Fazer carinho em ${petDisplayName(petName)}`}
            />
            {hearts.map((h) => (
                <span key={h.id} className={styles.heart} style={{ ['--hx' as string]: `${h.x}px` }} aria-hidden="true">❤</span>
            ))}
            <span className={styles.span}>{time}</span>
            <span className={styles.label}>{MODE_LABEL[mode]}</span>
        </div>
    );
};
