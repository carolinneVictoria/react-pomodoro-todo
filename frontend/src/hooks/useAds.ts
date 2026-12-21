import { useEffect, useSyncExternalStore } from "react";
import type { AgeGroup } from "../data";
import { adsStore, hideBanner, initAds, showBanner } from "../lib/ads";

export function useAdsState() {
    return useSyncExternalStore(adsStore.subscribe, adsStore.getSnapshot);
}

// Anúncios só depois do onboarding (que traz Termos/Privacidade) e nunca
// enquanto o cronômetro está rodando, para não atrapalhar o foco.
export function useAds(enabled: boolean, ageGroup: AgeGroup | null, suppressBanner: boolean) {
    const { ready } = useAdsState();

    useEffect(() => {
        if (enabled) void initAds(ageGroup);
    }, [enabled, ageGroup]);

    useEffect(() => {
        if (!ready) return;
        if (enabled && !suppressBanner) void showBanner();
        else void hideBanner();
    }, [ready, enabled, suppressBanner]);
}
