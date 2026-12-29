export type View = "timer" | "todo" | "stats" | "pet" | "time" | "prefs" | "account" | "pro";

// menu principal: o mesmo no topo (desktop) e na barra inferior (celular)
export const NAV_ITEMS: { key: View; icon: string; label: string }[] = [
    { key: "timer", icon: "⏱️", label: "Foco" },
    { key: "todo", icon: "📝", label: "Tarefas" },
    { key: "pet", icon: "🌱", label: "Pomyo" },
    { key: "stats", icon: "📊", label: "Estatísticas" },
];

// abas dentro do ⚙️
export const SETTINGS_ITEMS: { key: View; label: string }[] = [
    { key: "time", label: "Tempo" },
    { key: "prefs", label: "Preferências" },
    { key: "account", label: "Conta e privacidade" },
    { key: "pro", label: "⭐ Pro" },
];

export const isSettings = (view: View) => SETTINGS_ITEMS.some((item) => item.key === view);
