import { useId } from "react";
import styles from "./pet.module.css";
import { STAGES } from "../../lib/pet";
import { DEFAULT_LOOK, PALETTES, type PetLook } from "../../lib/petLook";
import { FaceAccessory, HeadAccessory } from "./accessories";
import { Scene } from "./scenes";

const INK = "#6b2a45";

type FaceProps = { cx: number; cy: number; k: number; happy?: boolean; look: PetLook };

// rostinho proporcional ao tamanho do corpo (k = raio / 100), centrado em (cx, cy)
const Face = ({ cx, cy, k, happy = false, look }: FaceProps) => {
    const eye = 5 * Math.max(k, 0.7);
    const { cheek, cheekHappy } = PALETTES[look.palette];
    const expression = happy ? "happy" : look.expression;
    const eyeY = cy - 50 * k;
    const left = cx - 28 * k;
    const right = cx + 28 * k;
    // olho fechado: bend > 0 curva para cima ("^", feliz); bend < 0, para baixo (dormindo)
    const arc = (x: number, bend = 1) =>
        `M${x - eye * 1.2} ${eyeY + eye * 0.6 * bend} Q${x} ${eyeY - eye * 1.4 * bend} ${x + eye * 1.2} ${eyeY + eye * 0.6 * bend}`;
    const line = { stroke: INK, strokeWidth: Math.max(2, 3 * k), strokeLinecap: "round" as const, fill: "none" };
    return (
        <>
            {expression === "happy" && <g {...line}><path d={arc(left)} /><path d={arc(right)} /></g>}
            {expression === "sleepy" && <g {...line}><path d={arc(left, -1)} /><path d={arc(right, -1)} /></g>}
            {expression === "wink" && (
                <>
                    <circle cx={left} cy={eyeY} r={eye} fill={INK} />
                    <path {...line} d={arc(right)} />
                </>
            )}
            {(expression === "default" || expression === "determined") && (
                <g className={styles.eyes}>
                    <circle cx={left} cy={eyeY} r={eye} fill={INK} />
                    <circle cx={right} cy={eyeY} r={eye} fill={INK} />
                </g>
            )}
            {expression === "determined" && (
                <path
                    {...line}
                    d={`M${left - eye * 1.6} ${eyeY - eye * 2.6} L${left + eye * 1.6} ${eyeY - eye * 1.5} M${right + eye * 1.6} ${eyeY - eye * 2.6} L${right - eye * 1.6} ${eyeY - eye * 1.5}`}
                />
            )}
            <ellipse cx={cx - 42 * k} cy={cy - 34 * k} rx={(happy ? 13 : 11) * k} ry={(happy ? 8.5 : 7) * k} fill={happy ? cheekHappy : cheek} />
            <ellipse cx={cx + 42 * k} cy={cy - 34 * k} rx={(happy ? 13 : 11) * k} ry={(happy ? 8.5 : 7) * k} fill={happy ? cheekHappy : cheek} />
            <path
                d={`M${cx - 8 * k} ${cy - 38 * k} Q${cx} ${cy - (happy ? 24 : 30) * k} ${cx + 8 * k} ${cy - 38 * k}`}
                stroke={INK}
                strokeWidth={Math.max(2, 3.5 * k)}
                strokeLinecap="round"
                fill="none"
            />
            <FaceAccessory cx={cx} cy={cy} k={k} id={look.face} />
        </>
    );
};

const Star = ({ x, y }: { x: number; y: number }) => (
    <path transform={`translate(${x} ${y})`} fill="#ffd98a" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" />
);

type BodyProps = { stage: number; happy?: boolean; look?: PetLook };

// Desenho do bichinho no sistema de coordenadas do tomate (corpo centrado em 140,150).
export const PetBody = ({ look = DEFAULT_LOOK, ...props }: BodyProps) => (
    <>
        <Body {...props} look={look} />
        <HeadAccessory stage={props.stage} id={look.head} />
    </>
);

const Body = ({ stage, happy = false, look }: BodyProps & { look: PetLook }) => {
    const s = STAGES[stage];
    const gradientId = `ripe${useId().replace(/\W/g, "")}`;
    // "quase maduro": do verde (topo) ao vermelho/cor do modo (base), passando por um tom alaranjado
    const fill = s.ripening ? `url(#${gradientId})` : (s.color ?? "var(--mode-color)");

    const { leaf: LEAF, stem: STEM } = PALETTES[look.palette];
    const leaf = (d: string) => <path d={d} fill={LEAF} />;

    if (s.kind === "seed") {
        return (
            <>
                <ellipse cx="140" cy="202" rx="62" ry="15" fill="#b98a5e" />
                <ellipse className={styles.fruit} cx="140" cy="156" rx="40" ry="52" fill={fill} />
                <Face cx={140} cy={162} k={0.55} happy={happy} look={look} />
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
                <Face cx={140} cy={178} k={0.52} happy={happy} look={look} />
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
                <Face cx={140} cy={218} k={0.5} happy={happy} look={look} />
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
                <path d="M140 54 C124 38 100 40 94 50 C108 60 126 62 140 54z" fill={LEAF} />
                <path d="M140 54 C156 38 180 40 186 50 C172 60 154 62 140 54z" fill={LEAF} />
                <path d="M140 56 C140 44 140 38 140 32" stroke={STEM} strokeWidth="7" strokeLinecap="round" fill="none" />
            </g>
            <Face cx={140} cy={150} k={k} happy={happy} look={look} />
        </>
    );
};

// Retrato independente do cronômetro (tela do bichinho e comemoração)
export const PetPortrait = ({ stage, size = 180, look = DEFAULT_LOOK }: { stage: number; size?: number; look?: PetLook }) => {
    const clipId = `scene${useId().replace(/\W/g, "")}`;
    return (
        <svg className={styles.portrait} viewBox="30 20 220 230" width={size} height={(size * 230) / 220} aria-hidden="true">
            {look.scene !== "none" && (
                <g data-scene>
                    <clipPath id={clipId}>
                        <rect x="30" y="20" width="220" height="230" rx="28" />
                    </clipPath>
                    <g clipPath={`url(#${clipId})`}><Scene id={look.scene} /></g>
                </g>
            )}
            <PetBody stage={stage} look={look} />
        </svg>
    );
};
