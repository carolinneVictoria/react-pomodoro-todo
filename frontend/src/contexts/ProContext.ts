import { createContext } from "react";
import type { PurchasesPackage } from "@revenuecat/purchases-capacitor";
import type { ProState, PurchaseResult } from "../lib/purchases";

export type ProContextType = ProState & {
    available: boolean; // false na web ou sem chave do RevenueCat
    paywallOpen: boolean;
    openPaywall: () => void;
    closePaywall: () => void;
    purchase: (p: PurchasesPackage) => Promise<PurchaseResult>;
    restore: () => Promise<boolean>;
};

export const ProContext = createContext<ProContextType | null>(null);
