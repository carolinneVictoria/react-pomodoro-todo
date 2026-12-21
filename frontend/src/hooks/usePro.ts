import { useContext } from "react";
import { ProContext } from "../contexts/ProContext";

export function usePro() {
    const context = useContext(ProContext);
    if (!context) throw new Error("usePro deve ser usado dentro de ProProvider");
    return context;
}
