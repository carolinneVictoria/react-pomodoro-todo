import { useSyncExternalStore } from "react";
import type { ThemeId } from "../data";

// Prévia de tema para quem não é Pro: aplica o visual, mas não grava nas configurações.
// Fica só em memória (some ao recarregar) e é limpa ao sair da tela de preferências.
let preview: ThemeId | null = null;
const listeners = new Set<() => void>();

export function setThemePreview(theme: ThemeId | null) {
    if (preview === theme) return;
    preview = theme;
    listeners.forEach((l) => l());
}

export function useThemePreview() {
    return useSyncExternalStore(
        (l) => {
            listeners.add(l);
            return () => void listeners.delete(l);
        },
        () => preview
    );
}
