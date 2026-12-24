import { STAGES } from "../../lib/pet";
import type { PetLook } from "../../lib/petLook";

const INK = "#6b2a45";

type Anchor = {
    head: { x: number; y: number; k: number; rotate: number };
    ears: { cy: number; rx: number; ry: number }; // corpo visto pelos fones
};

function anchorOf(stage: number): Anchor {
    const { kind, r } = STAGES[stage];
    if (kind === "seed") return { head: { x: 140, y: 115, k: 0.78, rotate: 0 }, ears: { cy: 156, rx: 40, ry: 52 } };
    // broto e mudinha têm folhas no alto: o acessório vai inclinado, ao lado
    if (kind === "sprout") return { head: { x: 154, y: 133, k: 0.66, rotate: 20 }, ears: { cy: 172, rx: 38, ry: 44 } };
    if (kind === "potted") return { head: { x: 171, y: 161, k: 0.7, rotate: 10 }, ears: { cy: 196, rx: 46, ry: 34 } };
    return { head: { x: 140, y: 150 - r + 17, k: (r / 100) * 1.2, rotate: 0 }, ears: { cy: 150, rx: r, ry: r } };
}

// Desenhados com a origem no topo da cabeça e escala do Tomatão
const HEADWEAR: Record<Exclude<PetLook["head"], "none" | "headphones">, React.ReactNode> = {
    bow: (
        <g fill="#f07fa3" stroke="#c94f78" strokeWidth="2" strokeLinejoin="round">
            <path d="M0-6 C-14-26 -38-26 -38-8 C-38 10 -14 8 0-6z" />
            <path d="M0-6 C14-26 38-26 38-8 C38 10 14 8 0-6z" />
            <circle cx="0" cy="-6" r="8" />
        </g>
    ),
    straw: (
        <g stroke="#b98a3e" strokeWidth="2">
            <path d="M-32-2 C-32-38 32-38 32-2z" fill="#f3d68b" />
            <path d="M-32-9 C-14-3 14-3 32-9 L32 0 L-32 0z" fill="#d8596a" stroke="none" />
            <ellipse cx="0" cy="2" rx="58" ry="10" fill="#f3d68b" />
        </g>
    ),
    flower: (
        <g transform="translate(20 -6)">
            {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-12" rx="8" ry="11" fill="#fff" stroke="#e7a9c4" strokeWidth="1.5" transform={`rotate(${a})`} />
            ))}
            <circle r="7" fill="#ffd05c" />
        </g>
    ),
    crown: (
        <g stroke="#c98f1d" strokeWidth="2" strokeLinejoin="round">
            <path d="M-32 6 L-36-24 L-17-10 L0-31 L17-10 L36-24 L32 6 Q0-4 -32 6z" fill="#ffd05c" />
            <circle cx="0" cy="-5" r="4.5" fill="#ea5d58" stroke="none" />
            <circle cx="-19" cy="-3" r="3" fill="#6fb7e9" stroke="none" />
            <circle cx="19" cy="-3" r="3" fill="#6fb7e9" stroke="none" />
        </g>
    ),
    beanie: (
        <g transform="translate(0 -6)">
            <path d="M-46 8 C-48-36 48-36 46 8 Q0-10 -46 8z" fill="#5f86c9" />
            {/* barra curva, acompanhando o contorno da cabeça */}
            <path d="M-48 8 Q0-10 48 8 Q55 17 47 21 Q0 3 -47 21 Q-55 17 -48 8z" fill="#e9f0fb" stroke="#b9c9e6" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="0" cy="-25" r="8" fill="#e9f0fb" stroke="#b9c9e6" strokeWidth="1.5" />
        </g>
    ),
};

export const HeadAccessory = ({ stage, id }: { stage: number; id: PetLook["head"] }) => {
    if (id === "none") return null;
    const { head, ears } = anchorOf(stage);
    if (id === "headphones") {
        const w = Math.max(12, ears.rx * 0.2);
        const h = Math.max(26, ears.ry * 0.5);
        return (
            <g>
                <path
                    d={`M${140 - ears.rx} ${ears.cy} A${ears.rx} ${ears.ry + 3} 0 0 1 ${140 + ears.rx} ${ears.cy}`}
                    fill="none" stroke="#4b4a63" strokeWidth={Math.max(5, ears.rx * 0.08)} strokeLinecap="round"
                />
                {[-1, 1].map((side) => (
                    <rect
                        key={side} x={140 + side * ears.rx - w / 2} y={ears.cy - h / 2} width={w} height={h} rx={w / 2}
                        fill="#8a7bd8" stroke="#4b4a63" strokeWidth="2"
                    />
                ))}
            </g>
        );
    }
    return <g transform={`translate(${head.x} ${head.y}) rotate(${head.rotate}) scale(${head.k})`}>{HEADWEAR[id]}</g>;
};

// Mesmas coordenadas do rosto: olhos em (cx ± 28k, cy - 50k)
export const FaceAccessory = ({ cx, cy, k, id }: { cx: number; cy: number; k: number; id: PetLook["face"] }) => {
    if (id === "none") return null;
    return (
        <g transform={`translate(${cx} ${cy}) scale(${k})`} strokeLinecap="round" strokeLinejoin="round">
            {id === "glasses" && (
                <g fill="#fff" fillOpacity="0.25" stroke={INK} strokeWidth="4">
                    <circle cx="-28" cy="-50" r="18" />
                    <circle cx="28" cy="-50" r="18" />
                    <path d="M-10-52 Q0-58 10-52" fill="none" />
                </g>
            )}
            {id === "sunglasses" && (
                <g fill="#2f2b3a">
                    <path d="M-50-62 H-6 Q-6-34 -27-34 Q-48-34 -50-62z" />
                    <path d="M50-62 H6 Q6-34 27-34 Q48-34 50-62z" />
                    <path d="M-50-61 H50" stroke="#2f2b3a" strokeWidth="5" />
                    <path d="M-40-55 L-32-44 M16-55 L24-44" stroke="#fff" strokeOpacity="0.5" strokeWidth="4" />
                </g>
            )}
            {id === "mustache" && (
                <path d="M0-39 C-6-47 -18-45 -22-37 C-24-33 -29-33 -32-36 C-30-25 -10-24 0-33 C10-24 30-25 32-36 C29-33 24-33 22-37 C18-45 6-47 0-39z" fill={INK} />
            )}
        </g>
    );
};
