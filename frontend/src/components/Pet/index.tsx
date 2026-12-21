import styles from "./pet.module.css";
import { STAGES } from "../../lib/pet";

const INK = "#6b2a45";

// rostinho proporcional ao tamanho do corpo (k = raio / 100), centrado em (cx, cy)
const Face = ({ cx, cy, k, happy = false }: { cx: number; cy: number; k: number; happy?: boolean }) => {
    const eye = 5 * Math.max(k, 0.7);
    // feliz (levando carinho): olhinhos viram arcos "^ ^" e o sorriso abre
    const arc = (x: number) => `M${x - eye * 1.2} ${cy - 50 * k + eye * 0.6} Q${x} ${cy - 50 * k - eye * 1.4} ${x + eye * 1.2} ${cy - 50 * k + eye * 0.6}`;
    return (
        <>
            {happy ? (
                <g stroke={INK} strokeWidth={Math.max(2, 3 * k)} strokeLinecap="round" fill="none">
                    <path d={arc(cx - 28 * k)} />
                    <path d={arc(cx + 28 * k)} />
                </g>
            ) : (
                <g className={styles.eyes}>
                    <circle cx={cx - 28 * k} cy={cy - 50 * k} r={eye} fill={INK} />
                    <circle cx={cx + 28 * k} cy={cy - 50 * k} r={eye} fill={INK} />
                </g>
            )}
            <ellipse cx={cx - 42 * k} cy={cy - 34 * k} rx={(happy ? 13 : 11) * k} ry={(happy ? 8.5 : 7) * k} fill={happy ? "#f8b5c8" : "#fbd5df"} />
            <ellipse cx={cx + 42 * k} cy={cy - 34 * k} rx={(happy ? 13 : 11) * k} ry={(happy ? 8.5 : 7) * k} fill={happy ? "#f8b5c8" : "#fbd5df"} />
            <path
                d={`M${cx - 8 * k} ${cy - 38 * k} Q${cx} ${cy - (happy ? 24 : 30) * k} ${cx + 8 * k} ${cy - 38 * k}`}
                stroke={INK}
                strokeWidth={Math.max(2, 3.5 * k)}
                strokeLinecap="round"
                fill="none"
            />
        </>
    );
};

const Star = ({ x, y }: { x: number; y: number }) => (
    <path transform={`translate(${x} ${y})`} fill="#ffd98a" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" />
);

// Desenho do bichinho no sistema de coordenadas do tomate (corpo centrado em 140,150).
export const PetBody = ({ stage, happy = false }: { stage: number; happy?: boolean }) => {
    const s = STAGES[stage];
    const fill = s.color ?? "var(--mode-color)";

    if (s.r === 0) {
        return (
            <>
                <ellipse cx="140" cy="202" rx="62" ry="15" fill="#b98a5e" />
                <ellipse className={styles.fruit} cx="140" cy="156" rx="40" ry="52" fill={fill} />
                <Face cx={140} cy={162} k={0.55} happy={happy} />
            </>
        );
    }

    const k = s.r / 100;
    const leafK = Math.max(k, 0.75);
    const top = 150 - s.r + 4;
    return (
        <>
            {stage === STAGES.length - 1 && (
                <>
                    <Star x={64} y={64} />
                    <Star x={218} y={62} />
                    <Star x={226} y={228} />
                </>
            )}
            <circle className={styles.fruit} cx="140" cy="150" r={s.r} fill={fill} />
            <ellipse
                cx={140 - 36 * k}
                cy={150 - 46 * k}
                rx={16 * k}
                ry={24 * k}
                fill="#fff"
                opacity="0.22"
                transform={`rotate(-20 ${140 - 36 * k} ${150 - 46 * k})`}
            />
            <g transform={`translate(140 ${top}) scale(${leafK}) translate(-140 -54)`}>
                <path d="M140 54 C124 38 100 40 94 50 C108 60 126 62 140 54z" fill="#a9e3b8" />
                <path d="M140 54 C156 38 180 40 186 50 C172 60 154 62 140 54z" fill="#a9e3b8" />
                <path d="M140 56 C140 44 140 38 140 32" stroke="#4aa564" strokeWidth="7" strokeLinecap="round" fill="none" />
            </g>
            <Face cx={140} cy={150} k={k} happy={happy} />
        </>
    );
};

// Retrato independente do cronômetro (tela do bichinho e comemoração)
export const PetPortrait = ({ stage, size = 180 }: { stage: number; size?: number }) => (
    <svg className={styles.portrait} viewBox="30 20 220 230" width={size} height={(size * 230) / 220} aria-hidden="true">
        <PetBody stage={stage} />
    </svg>
);
