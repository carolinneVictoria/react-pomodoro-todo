export function IconPencil() {
    return (
        <svg width="16" height="20" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 14L9.375 6.625L11.875 9.125L4.5 16.5H2V14ZM13.8125 6.25C13.9375 6.375 14 6.53125 14 6.71875C14 6.90625 13.9375 7.0625 13.8125 7.1875L12.5938 8.40625L10.0938 5.90625L11.3125 4.6875C11.4375 4.5625 11.5938 4.5 11.7812 4.5C11.9688 4.5 12.125 4.5625 12.25 4.6875L13.8125 6.25Z" fill="currentColor" />
        </svg>
    );
}

export function IconTrash() {
    return (
        <svg width="10" height="13" viewBox="0 0 10 13" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9.65625 1.15625V2.5H0.34375V1.15625H2.65625L3.34375 0.5H6.65625L7.34375 1.15625H9.65625ZM1 11.1562V3.15625H9V11.1562C9 11.5104 8.86458 11.8229 8.59375 12.0938C8.32292 12.3646 8.01042 12.5 7.65625 12.5H2.34375C1.98958 12.5 1.67708 12.3646 1.40625 12.0938C1.13542 11.8229 1 11.5104 1 11.1562Z" fill="currentColor" />
        </svg>
    );
}

export function IconClose() {
    return (
        <svg width="15" height="15" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9.65625 1.28125L5.9375 5L9.65625 8.71875L8.71875 9.65625L5 5.9375L1.28125 9.65625L0.34375 8.71875L4.0625 5L0.34375 1.28125L1.28125 0.34375L5 4.0625L8.71875 0.34375L9.65625 1.28125Z" fill="currentColor" />
        </svg>
    );
}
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
