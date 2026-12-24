export type View = "timer" | "todo" | "stats" | "pet" | "time" | "prefs" | "account" | "privacy" | "pro";

export const ITEMS: { key: View; icon: string; label: string }[] = [
    { key: "timer", icon: "⏱️", label: "Cronômetro" },
    { key: "todo", icon: "📝", label: "Lista To-Do" },
    { key: "pet", icon: "🌱", label: "Meu Tomatinho" },
    { key: "stats", icon: "📊", label: "Estatísticas" },
    { key: "pro", icon: "⭐", label: "Tomatinho Pro" },
    { key: "time", icon: "⚙️", label: "Configurações de tempo" },
    { key: "prefs", icon: "🎛️", label: "Preferências" },
    { key: "account", icon: "👤", label: "Configurações de conta" },
    { key: "privacy", icon: "🔒", label: "Privacidade e dados" },
];

// atalhos da barra inferior (no mobile, ficam fora do menu lateral)
export const SHORT_LABEL: Partial<Record<View, string>> = {
    timer: "Cronômetro",
    todo: "Tarefas",
    pet: "Tomatinho",
    stats: "Estatísticas",
};
