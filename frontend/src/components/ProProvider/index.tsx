import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ProContext, type ProContextType } from "../../contexts/ProContext";
import { useAuth } from "../../hooks/useAuth";
import {
    initPurchases, linkUser, loadOfferings, purchasePackage, purchasesStore, restorePurchases, unlinkUser,
} from "../../lib/purchases";
import { isNative } from "../../lib/native";
import { Paywall } from "../Paywall";

// libera todas as funcionalidades Pro sem compra: na web publicada (não há venda por lá)
// e em builds de testers (VITE_UNLOCK_ALL=true)
const unlockAll = import.meta.env.VITE_UNLOCK_ALL === "true" || (!isNative && import.meta.env.PROD);
const configured = isNative && !!import.meta.env.VITE_REVENUECAT_ANDROID_KEY;

const ProProvider = ({ children }: { children: ReactNode }) => {
    const state = useSyncExternalStore(purchasesStore.subscribe, purchasesStore.getSnapshot);
    const { user } = useAuth();
    const [paywallOpen, setPaywallOpen] = useState(false);

    useEffect(() => { void initPurchases(); }, []);

    // login opcional: vincula/desvincula a compra ao usuário do Supabase
    const userId = user?.id;
    useEffect(() => {
        if (!state.ready) return;
        if (userId) void linkUser(userId);
        else void unlinkUser();
    }, [state.ready, userId]);

    const openPaywall = useCallback(() => {
        setPaywallOpen(true);
        void loadOfferings();
    }, []);
    const closePaywall = useCallback(() => setPaywallOpen(false), []);

    const value = useMemo<ProContextType>(() => ({
        ...state,
        isPro: state.isPro || unlockAll,
        available: configured && !unlockAll,
        paywallOpen,
        openPaywall,
        closePaywall,
        purchase: purchasePackage,
        restore: restorePurchases,
    }), [state, paywallOpen, openPaywall, closePaywall]);

    return (
        <ProContext.Provider value={value}>
            {children}
            <Paywall />
        </ProContext.Provider>
    );
};

export default ProProvider;
