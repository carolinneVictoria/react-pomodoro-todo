import type { Care, FocusSession } from "../data";

const HOUR = 3_600_000;
const EMPTY_AFTER = 48 * HOUR;
const AFFECTION_AFTER = 4 * HOUR;
const SAD_AFTER = 72 * HOUR;
const AWAY_AFTER = 168 * HOUR;
export const RETURN_POMODOROS = 2;

export const NEEDS = [
    { key: "fedAt", label: "Fome", action: "Alimentar", gesture: "eat", cooldown: 4 * HOUR },
    { key: "pattedAt", label: "Carinho", action: "Carinho", gesture: "pat", cooldown: 0 },
    { key: "playedAt", label: "Diversão", action: "Brincar", gesture: "play", cooldown: HOUR },
] as const;

export function newCare(): Care {
    const now = new Date().toISOString();
    return { since: now, fedAt: now, pattedAt: now, playedAt: now, awayAt: null };
}

export const meter = (at: string, now: number) =>
    Math.round(Math.min(100, Math.max(0, 100 - ((now - Date.parse(at)) / EMPTY_AFTER) * 100)));

// Old saves have no affection timestamp. Other care must not refill it.
export function affection(care: Care, now: number) {
    const elapsed = now - Date.parse(care.pattedAt ?? care.since);
    return Math.max(0, Math.min(100, Math.ceil(100 * (1 - elapsed / AFFECTION_AFTER))));
}

// cuidado ou foco concluído mais recente
export function lastActivity(care: Care, sessions: FocusSession[]) {
    return sessions.reduce(
        (last, s) => (s.mode === "pomodoro" ? Math.max(last, Date.parse(s.startedAt) + s.durationS * 1000) : last),
        Math.max(Date.parse(care.pattedAt ?? care.since), Date.parse(care.since), Date.parse(care.fedAt), Date.parse(care.playedAt))
    );
}

export const isSad = (care: Care, sessions: FocusSession[], now: number) =>
    now - lastActivity(care, sessions) >= SAD_AFTER;

// instante em que fugiu; null = ainda está em casa
export function ranAwayAt(care: Care, sessions: FocusSession[], now: number) {
    const at = lastActivity(care, sessions) + AWAY_AFTER;
    return now >= at ? new Date(at).toISOString() : null;
}

export const returnProgress = (awayAt: string, sessions: FocusSession[]) =>
    sessions.filter((s) => s.mode === "pomodoro" && Date.parse(s.startedAt) >= Date.parse(awayAt)).length;

const LOW = 30;
const LINES = {
    lonely: [
        "{n} está com saudade de um carinho.",
        "Um cafuné faria bem ao {n}.",
        "{n} quer ficar pertinho de você.",
    ],
    sad: [
        "{n} está triste porque você sumiu dos pomodoros.",
        "{n} já está falando sozinho. Bora focar?",
        "{n} acha que foi trocado por outro timer.",
    ],
    hungry: [
        "{n} está com fome. A barriga fez mais barulho que o alarme.",
        "{n} está olhando para o seu lanche.",
        "{n} considera comer a própria folha.",
    ],
    bored: [
        "{n} está entediado. Já contou os pixels da tela duas vezes.",
        "{n} quer brincar. A bola também.",
        "{n} está ensaiando uma fuga dramática de tédio.",
    ],
    happy: [
        "{n} está de bem com a vida.",
        "{n} acha você incrível. Não espalhe.",
        "{n} está fingindo que trabalha junto.",
    ],
};

// fala do narrador; a frase gira a cada minuto
export function narration(care: Care, sessions: FocusSession[], name: string, now: number) {
    const mood = petMood(care, sessions, now);
    const lines = LINES[mood === "happy" && !affection(care, now) ? "lonely" : mood];
    return lines[Math.floor(now / 60_000) % lines.length].replace("{n}", name);
}

export function petMood(care: Care, sessions: FocusSession[], now: number) {
    return isSad(care, sessions, now) ? "sad" : needMood(meter(care.fedAt, now), meter(care.playedAt, now));
}

export function needMood(food: number, fun: number) {
    return food <= LOW ? "hungry" : fun <= LOW ? "bored" : "happy";
}
