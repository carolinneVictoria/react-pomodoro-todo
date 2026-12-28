export type PetLook = {
    head: "none" | "bow" | "straw" | "flower" | "crown" | "beanie" | "headphones";
    face: "none" | "glasses" | "mustache" | "sunglasses";
    palette: "classic" | "peach" | "lavender" | "autumn";
    expression: "default" | "wink" | "sleepy" | "determined";
    scene: "none" | "garden" | "living" | "bedroom" | "beach";
};
export type LookCategory = keyof PetLook;

type Unlock = "free" | "pro" | { pomodoros: number };
export type LookItem = { [C in LookCategory]: { category: C; id: PetLook[C]; name: string; unlock: Unlock } }[LookCategory];
export type LookContext = { isPro: boolean; total: number };

export const DEFAULT_LOOK: PetLook = { head: "none", face: "none", palette: "classic", expression: "default", scene: "none" };

// As conquistas usam os mesmos limites de STAGES (lib/pet.ts): cada evolução libera um item.
export const LOOK_ITEMS: LookItem[] = [
    { category: "head", id: "none", name: "Nenhum", unlock: "free" },
    { category: "head", id: "bow", name: "Laço", unlock: "free" },
    { category: "head", id: "straw", name: "Chapéu de palha", unlock: "free" },
    { category: "head", id: "flower", name: "Flor", unlock: { pomodoros: 5 } },
    { category: "head", id: "crown", name: "Coroa", unlock: { pomodoros: 20 } },
    { category: "head", id: "beanie", name: "Gorro", unlock: "pro" },
    { category: "head", id: "headphones", name: "Fones", unlock: "pro" },
    { category: "face", id: "none", name: "Nenhum", unlock: "free" },
    { category: "face", id: "glasses", name: "Óculos redondos", unlock: "free" },
    { category: "face", id: "mustache", name: "Bigode", unlock: { pomodoros: 15 } },
    { category: "face", id: "sunglasses", name: "Óculos escuros", unlock: "pro" },
    { category: "palette", id: "classic", name: "Clássica", unlock: "free" },
    { category: "palette", id: "peach", name: "Pêssego", unlock: "free" },
    { category: "palette", id: "lavender", name: "Lavanda", unlock: { pomodoros: 2 } },
    { category: "palette", id: "autumn", name: "Outono", unlock: "pro" },
    { category: "expression", id: "default", name: "Padrão", unlock: "free" },
    { category: "expression", id: "wink", name: "Piscando", unlock: "free" },
    { category: "expression", id: "sleepy", name: "Sonolento", unlock: { pomodoros: 10 } },
    { category: "expression", id: "determined", name: "Determinado", unlock: "pro" },
    { category: "scene", id: "none", name: "Nenhum", unlock: "free" },
    { category: "scene", id: "garden", name: "Jardim", unlock: "free" },
    { category: "scene", id: "living", name: "Sala", unlock: "free" },
    { category: "scene", id: "bedroom", name: "Quarto", unlock: "free" },
    { category: "scene", id: "beach", name: "Praia", unlock: "pro" },
];

export const PALETTES: Record<PetLook["palette"], { leaf: string; stem: string; cheek: string; cheekHappy: string }> = {
    classic: { leaf: "#a9e3b8", stem: "#4aa564", cheek: "#fbd5df", cheekHappy: "#f8b5c8" },
    peach: { leaf: "#cfe59a", stem: "#7d9f3f", cheek: "#ffc9a3", cheekHappy: "#ffb07d" },
    lavender: { leaf: "#cdbcf2", stem: "#8468bd", cheek: "#e3ccff", cheekHappy: "#d0aefc" },
    autumn: { leaf: "#f2b35e", stem: "#a8602c", cheek: "#ffb59e", cheekHappy: "#ff9a7c" },
};

export const isUnlocked = ({ unlock }: LookItem, { isPro, total }: LookContext) =>
    unlock === "free" || (unlock === "pro" ? isPro : total >= unlock.pomodoros);

export const withItem = (look: PetLook, item: LookItem): PetLook => ({ ...look, [item.category]: item.id });

// O que pode ser exibido agora: item bloqueado ou desconhecido vira o padrão, sem apagar a escolha salva
export function resolveLook(look: PetLook, context: LookContext): PetLook {
    return LOOK_ITEMS
        .filter((item) => look[item.category] === item.id && isUnlocked(item, context))
        .reduce(withItem, DEFAULT_LOOK);
}

export const itemUnlockedAt = (total: number) =>
    LOOK_ITEMS.find(({ unlock }) => typeof unlock === "object" && unlock.pomodoros === total);

// Área da foto 9:16 nas coordenadas do bichinho; o retrato mostra só o miolo (30 20 220 230)
export const SCENE_VIEWBOX = { x: -4, y: -88, w: 288, h: 512 };
