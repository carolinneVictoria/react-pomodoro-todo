import {
    AdMob,
    AdmobConsentStatus,
    BannerAdPluginEvents,
    BannerAdPosition,
    BannerAdSize,
    MaxAdContentRating,
    type AdMobBannerSize,
} from "@capacitor-community/admob";
import { isNative } from "./native";
import type { AgeGroup } from "../data";

// IDs de TESTE do Google. Em produção defina VITE_ADMOB_BANNER_ID no .env
// (e troque o admob_app_id em android/app/src/main/res/values/strings.xml).
const TEST_BANNER_ID = "ca-app-pub-3940256099942544/6300978111";
const bannerId = (import.meta.env.VITE_ADMOB_BANNER_ID as string | undefined) || TEST_BANNER_ID;
const isTesting = bannerId === TEST_BANNER_ID;

type AdsState = { ready: boolean; privacyOptionsRequired: boolean };

let state: AdsState = { ready: false, privacyOptionsRequired: false };
const listeners = new Set<() => void>();
const setState = (next: AdsState) => {
    state = next;
    listeners.forEach((l) => l());
};

export const adsStore = {
    subscribe(l: () => void) {
        listeners.add(l);
        return () => void listeners.delete(l);
    },
    getSnapshot: () => state,
};

let initPromise: Promise<void> | null = null;
let bannerVisible = false;

// Ordem exigida pela LGPD/UMP: primeiro o consentimento, só depois o SDK de anúncios.
// Menores de 18 (e faixa desconhecida, por precaução): anúncios sempre não personalizados
// e com classificação de conteúdo restrita.
export function initAds(ageGroup: AgeGroup | null): Promise<void> {
    if (!isNative) return Promise.resolve();
    initPromise ??= (async () => {
        try {
            const minor = ageGroup !== "adult";
            let info = await AdMob.requestConsentInfo({ tagForUnderAgeOfConsent: minor });
            if (info.status === AdmobConsentStatus.REQUIRED && info.isConsentFormAvailable) {
                info = await AdMob.showConsentForm();
            }
            if (!info.canRequestAds) return;

            await AdMob.initialize({
                initializeForTesting: isTesting,
                ...(minor && {
                    tagForUnderAgeOfConsent: true,
                    maxAdContentRating: MaxAdContentRating.ParentalGuidance,
                }),
            });
            await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size: AdMobBannerSize) => {
                document.documentElement.style.setProperty("--banner-h", `${size.height}px`);
            });
            setState({
                ready: true,
                // o enum não é exportado pelo plugin: compara pelo valor
                privacyOptionsRequired: String(info.privacyOptionsRequirementStatus) === "REQUIRED",
            });
        } catch {
            initPromise = null; // permite tentar de novo na próxima abertura
        }
    })();
    return initPromise;
}

export async function showBanner() {
    if (!state.ready || bannerVisible) return;
    bannerVisible = true;
    try {
        await AdMob.showBanner({
            adId: bannerId,
            adSize: BannerAdSize.ADAPTIVE_BANNER,
            position: BannerAdPosition.BOTTOM_CENTER,
            isTesting,
        });
    } catch {
        bannerVisible = false;
    }
}

export async function hideBanner() {
    if (!bannerVisible) return;
    bannerVisible = false;
    document.documentElement.style.removeProperty("--banner-h");
    await AdMob.removeBanner().catch(() => {});
}

// Revogar/alterar o consentimento (LGPD art. 8º, §5º)
export async function openPrivacyOptions() {
    await AdMob.showPrivacyOptionsForm();
}
