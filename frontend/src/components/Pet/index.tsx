import { useId } from "react";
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
    const gradientId = `ripe${useId().replace(/\W/g, "")}`;
    // "quase maduro": do verde (topo) ao vermelho/cor do modo (base), passando por um tom alaranjado
    const fill = s.ripening ? `url(#${gradientId})` : (s.color ?? "var(--mode-color)");

    const LEAF = "#a9e3b8";
    const STEM = "#4aa564";
    const leaf = (d: string) => <path d={d} fill={LEAF} />;

    if (s.kind === "seed") {
        return (
            <>
                <ellipse cx="140" cy="202" rx="62" ry="15" fill="#b98a5e" />
                <ellipse className={styles.fruit} cx="140" cy="156" rx="40" ry="52" fill={fill} />
                <Face cx={140} cy={162} k={0.55} happy={happy} />
            </>
        );
    }

    // Broto: a semente (com carinha) já aberta, com um caule e duas folhinhas saindo da terra
    if (s.kind === "sprout") {
        return (
            <>
                <ellipse cx="140" cy="206" rx="62" ry="15" fill="#b98a5e" />
                <path d="M140 134 L140 92" stroke={STEM} strokeWidth="7" strokeLinecap="round" fill="none" />
                {leaf("M140 96 C120 72 90 80 92 98 C110 108 130 106 140 96z")}
                {leaf("M140 96 C160 72 190 80 188 98 C170 108 150 106 140 96z")}
                <ellipse className={styles.fruit} cx="140" cy="172" rx="38" ry="44" fill={fill} />
                <Face cx={140} cy={178} k={0.52} happy={happy} />
                <path d="M84 208 Q140 180 196 208 Z" fill="#b98a5e" />
            </>
        );
    }

    // Mudinha: plantinha em um vasinho de barro com carinha, e um tomatinho verde brotando
    if (s.kind === "potted") {
        return (
            <>
                <path d="M140 160 C140 136 138 118 140 98" stroke={STEM} strokeWidth="7" strokeLinecap="round" fill="none" />
                {leaf("M140 138 C116 126 92 132 90 146 C110 156 130 152 140 138z")}
                {leaf("M140 138 C164 126 188 132 190 146 C170 156 150 152 140 138z")}
                {leaf("M140 114 C122 98 100 100 96 112 C112 122 130 122 140 114z")}
                {leaf("M140 114 C158 98 180 100 184 112 C168 122 150 122 140 114z")}
                <circle cx="140" cy="88" r="13" fill="#9bd66a" />
                <path d="M140 80 C132 74 126 76 124 80 C130 84 136 84 140 80z M140 80 C148 74 154 76 156 80 C150 84 144 84 140 80z" fill={STEM} />
                <path
                    className={styles.fruit}
                    d="M94 168 L186 168 L178 226 Q177 234 169 234 L111 234 Q103 234 102 226 Z"
                    fill="#e2926b"
                />
                <rect x="84" y="156" width="112" height="20" rx="10" fill="#ee9f7a" />
                <ellipse cx="112" cy="196" rx="6" ry="14" fill="#fff" opacity="0.22" />
                <Face cx={140} cy={218} k={0.5} happy={happy} />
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
            {s.ripening && (
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#8fd16a" />
                        <stop offset="0.45" stopColor="#f2b35e" />
                        <stop offset="1" style={{ stopColor: "var(--mode-color)" }} />
                    </linearGradient>
                </defs>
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
