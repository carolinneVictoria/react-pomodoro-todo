export type View = "timer" | "todo" | "stats" | "pet" | "time" | "prefs" | "account" | "pro";

// menu principal: o mesmo no topo (desktop) e na barra inferior (celular)
export const NAV_ITEMS: { key: "timer" | "pet" | "stats" | "todo"; label: string }[] = [
    { key: "timer", label: "Foco" },
    { key: "todo", label: "Tarefas" },
    { key: "pet", label: "Pomyo" },
    { key: "stats", label: "Estatísticas" },
];

// abas dentro do ⚙️
export const SETTINGS_ITEMS: { key: View; label: string }[] = [
    { key: "time", label: "Tempo" },
    { key: "prefs", label: "Preferências" },
    { key: "account", label: "Conta e privacidade" },
    { key: "pro", label: "Pro" },
];

export const isSettings = (view: View) => SETTINGS_ITEMS.some((item) => item.key === view);
