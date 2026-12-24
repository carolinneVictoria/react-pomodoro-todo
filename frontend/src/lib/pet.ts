export type Stage = {
    name: string;
    min: number; // pomodoros concluídos para chegar neste estágio
    kind: "seed" | "sprout" | "potted" | "tomato";
    r: number; // raio do corpo (só tomates)
    color: string | null; // null = cor do modo atual
    ripening?: boolean; // quase maduro: degradê do verde até a cor do modo
};

export const STAGES: Stage[] = [
    { name: "Semente", min: 0, kind: "seed", r: 0, color: "#d9b382" },
    { name: "Broto", min: 2, kind: "sprout", r: 0, color: "#d9b382" },
    { name: "Mudinha", min: 5, kind: "potted", r: 0, color: null },
    { name: "Tomatinho bebê", min: 10, kind: "tomato", r: 82, color: "#8fd16a" },
    { name: "Tomatinho", min: 15, kind: "tomato", r: 92, color: null, ripening: true },
    { name: "Tomatão", min: 20, kind: "tomato", r: 100, color: null },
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
