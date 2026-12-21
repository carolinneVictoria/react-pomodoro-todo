import { createContext } from "react";
import type { Settings } from "../data";

export type SettingsContextType = Settings & {
    update: (patch: Partial<Settings>) => void;
    // aplica configurações vindas da nuvem sem alterar o updatedAt
    replace: (settings: Settings) => void;
};

export const SettingsContext = createContext<SettingsContextType | null>(null);
