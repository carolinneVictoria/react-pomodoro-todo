import { PomyoIcon } from "./PomyoIcon";
export function IconPencil() {return <PomyoIcon name="edit" />}
export function IconTrash() {return <svg {...stroke} width="18" height="18"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>}
export function IconClose() {return <PomyoIcon name="close" />}
// Ícones do Pomyo: traço de 2px, pontas redondas, herdam a cor (wine-700)
const stroke = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
} as const;

export function IconPlay() {
    return (
        <svg {...stroke}>
            <path d="M8 5.5v13l11-6.5-11-6.5z" />
        </svg>
    );
}

export function IconPause() {
    return (
        <svg {...stroke}>
            <path d="M8.5 5.5v13M15.5 5.5v13" />
        </svg>
    );
}

export function IconShare() {
    return (
        <svg {...stroke}>
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
        </svg>
    );
}

export function IconReset() {
    return (
        <svg {...stroke}>
            <path d="M4 12a8 8 0 1 0 2.6-5.9" />
            <path d="M4 4.5v4h4" />
        </svg>
    );
}
