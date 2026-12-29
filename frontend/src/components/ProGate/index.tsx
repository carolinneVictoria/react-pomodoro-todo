import { PomyoIcon } from "../Icons/PomyoIcon";
import type { ReactNode } from "react";
import { usePro } from "../../hooks/usePro";

// Recurso Pro: para quem não é Pro, mostra um selo e abre o paywall ao tocar.
export const ProGate = ({ children, label }: { children: ReactNode; label?: string }) => {
    const { isPro, openPaywall } = usePro();
    if (isPro) return <>{children}</>;
    return (
        <button type="button" onClick={openPaywall} style={{ width: "100%", textAlign: "left" }}>
            <PomyoIcon name="lock" /> {label ?? "Recurso Pro"}
        </button>
    );
};
