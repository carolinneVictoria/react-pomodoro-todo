export type PetLook = {
    head: "none" | "bow" | "straw" | "flower" | "crown" | "beanie" | "headphones" | "cowboy" | "bunny" | "beret" | "star";
    face: "none" | "glasses" | "mustache" | "sunglasses" | "mask" | "kitty" | "monocle" | "patch" | "square";
    palette: "classic" | "peach" | "lavender" | "autumn" | "pomodoro" | "mint" | "blueberry" | "berry" | "cream";
    expression: "default" | "wink" | "sleepy" | "determined" | "sad" | "happy" | "surprise" | "shy" | "calm";
    scene: "none" | "garden" | "living" | "bedroom" | "beach" | "winter" | "night" | "woods" | "candy" | "rain" | "cosmos";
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
    { category: "face", id: "mask", name: "Máscara", unlock: "free" },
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
    { category: "scene", id: "winter", name: "Inverno", unlock: "pro" },
    { category: "scene", id: "night", name: "Noite", unlock: "free" },
    { category: "head", id: "cowboy", name: "Cowboy", unlock: "free" },
    { category: "head", id: "bunny", name: "Coelhinho", unlock: "free" },
    { category: "head", id: "beret", name: "Boina", unlock: "free" },
    { category: "head", id: "star", name: "Presilha estrela", unlock: "free" },
    { category: "face", id: "kitty", name: "Gatinho", unlock: "free" },
    { category: "face", id: "monocle", name: "Monóculo", unlock: "free" },
    { category: "face", id: "patch", name: "Curativo", unlock: "free" },
    { category: "face", id: "square", name: "Óculos menta", unlock: "free" },
    { category: "palette", id: "pomodoro", name: "Pomodoro", unlock: "free" },
    { category: "palette", id: "mint", name: "Menta", unlock: "free" },
    { category: "palette", id: "blueberry", name: "Mirtilo", unlock: "free" },
    { category: "palette", id: "berry", name: "Framboesa", unlock: "free" },
    { category: "palette", id: "cream", name: "Baunilha", unlock: "free" },
    { category: "expression", id: "sad", name: "Triste", unlock: "free" },
    { category: "expression", id: "happy", name: "Radiante", unlock: "free" },
    { category: "expression", id: "surprise", name: "Surpreso", unlock: "free" },
    { category: "expression", id: "shy", name: "Envergonhado", unlock: "free" },
    { category: "expression", id: "calm", name: "Zen", unlock: "free" },
    { category: "scene", id: "woods", name: "Bosque", unlock: "free" },
    { category: "scene", id: "candy", name: "Docelândia", unlock: "free" },
    { category: "scene", id: "rain", name: "Chuvinha", unlock: "free" },
    { category: "scene", id: "cosmos", name: "Cosmos", unlock: "free" },
];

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
