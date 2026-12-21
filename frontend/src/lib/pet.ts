export type Stage = {
    name: string;
    min: number; // pomodoros concluídos para chegar neste estágio
    r: number; // raio do corpo (0 = semente)
    color: string | null; // null = cor do modo atual
};

export const STAGES: Stage[] = [
    { name: "Semente", min: 0, r: 0, color: "#d9b382" },
    { name: "Broto", min: 2, r: 56, color: "#8fd6a0" },
    { name: "Mudinha", min: 5, r: 70, color: "#cfe58a" },
    { name: "Tomatinho bebê", min: 10, r: 82, color: null },
    { name: "Tomatinho", min: 15, r: 92, color: null },
    { name: "Tomatão", min: 20, r: 100, color: null },
];

export const DEFAULT_PET_NAME = "Tomatinho";
export const PET_NAME_MAX = 20;
export const petDisplayName = (name: string) => name.trim() || DEFAULT_PET_NAME;

export function stageIndex(total: number) {
    let index = 0;
    STAGES.forEach((s, i) => {
        if (total >= s.min) index = i;
    });
    return index;
}

export function petProgress(total: number) {
    const stage = stageIndex(total);
    const next = STAGES[stage + 1] ?? null;
    const base = STAGES[stage].min;
    return {
        stage,
        next,
        remaining: next ? next.min - total : 0,
        pct: next ? Math.round(((total - base) / (next.min - base)) * 100) : 100,
    };
}
