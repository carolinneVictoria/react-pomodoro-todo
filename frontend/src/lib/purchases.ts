import { Purchases, type CustomerInfo, type PurchasesPackage } from "@revenuecat/purchases-capacitor";
import { Preferences } from "@capacitor/preferences";
import { isNative } from "./native";

// Chave pública do SDK Android (RevenueCat → Project settings → API keys). Não é segredo.
const apiKey = import.meta.env.VITE_REVENUECAT_ANDROID_KEY as string | undefined;
const PRO_ENTITLEMENT = "pro";
const CACHE_KEY = "pro:isPro";

export type ProState = {
    ready: boolean;
    isPro: boolean;
    packages: PurchasesPackage[];
    // plano ativo (para a tela de status)
    activeProductId: string | null;
    expiresAt: string | null;
    willRenew: boolean;
};

// Só no servidor de desenvolvimento (npm run dev): o Pro começa ligado para testar os recursos.
// Para testar como usuário grátis: localStorage.setItem("dev:pro", "off") no console e recarregar. Fora do dev (builds de produção) este bloco não existe.
const DEV_KEY = "dev:pro";
const DEV = import.meta.env.DEV;
const devPro = () => localStorage.getItem(DEV_KEY) !== "off";

let state: ProState = { ready: false, isPro: DEV && devPro(), packages: [], activeProductId: null, expiresAt: null, willRenew: false };
const listeners = new Set<() => void>();
const setState = (patch: Partial<ProState>) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
};

export const purchasesStore = {
    subscribe(l: () => void) {
        listeners.add(l);
        return () => void listeners.delete(l);
    },
    getSnapshot: () => state,
};

function applyCustomerInfo(info: CustomerInfo) {
    if (DEV) return; // em dev o estado do Pro é simulado
    const ent = info.entitlements.active[PRO_ENTITLEMENT];
    const isPro = !!ent;
    setState({
        isPro,
        activeProductId: ent?.productIdentifier ?? null,
        expiresAt: ent?.expirationDate ?? null,
        willRenew: ent?.willRenew ?? false,
    });
    void Preferences.set({ key: CACHE_KEY, value: isPro ? "1" : "0" });
}

let initPromise: Promise<void> | null = null;

export function initPurchases(): Promise<void> {
    if (!isNative || !apiKey) return Promise.resolve();
    initPromise ??= (async () => {
        try {
            // abre offline sem "piscar" anúncio: usa o último estado conhecido
            const cached = await Preferences.get({ key: CACHE_KEY });
            if (cached.value === "1") setState({ isPro: true });

            await Purchases.configure({ apiKey });
            await Purchases.addCustomerInfoUpdateListener(applyCustomerInfo);
            const { customerInfo } = await Purchases.getCustomerInfo();
            applyCustomerInfo(customerInfo);
            setState({ ready: true });
            await loadOfferings();
        } catch {
            initPromise = null;
        }
    })();
    return initPromise;
}

export async function loadOfferings() {
    if (!state.ready) return;
    try {
        const offerings = await Purchases.getOfferings();
        setState({ packages: offerings.current?.availablePackages ?? [] });
    } catch {
        /* sem rede: o paywall mostra o aviso */
    }
}

export type PurchaseResult = "ok" | "cancelled" | "error";

export async function purchasePackage(aPackage: PurchasesPackage): Promise<PurchaseResult> {
    try {
        const { customerInfo } = await Purchases.purchasePackage({ aPackage });
        applyCustomerInfo(customerInfo);
        return "ok";
    } catch (e) {
        return (e as { userCancelled?: boolean })?.userCancelled ? "cancelled" : "error";
    }
}

export async function restorePurchases(): Promise<boolean> {
    try {
        const { customerInfo } = await Purchases.restorePurchases();
        applyCustomerInfo(customerInfo);
        return !!customerInfo.entitlements.active[PRO_ENTITLEMENT];
    } catch {
        return false;
    }
}

// Vincula a compra ao usuário do Supabase (opcional): permite recuperar o Pro em outro aparelho.
export async function linkUser(userId: string) {
    if (!state.ready) return;
    try {
        const { customerInfo } = await Purchases.logIn({ appUserID: userId });
        applyCustomerInfo(customerInfo);
    } catch { /* mantém o ID anônimo */ }
}

export async function unlinkUser() {
    if (!state.ready) return;
    try {
        const { isAnonymous } = await Purchases.isAnonymous();
        if (isAnonymous) return;
        const { customerInfo } = await Purchases.logOut();
        applyCustomerInfo(customerInfo);
    } catch { /* ignora */ }
}

export const MANAGE_SUBSCRIPTIONS_URL = "https://play.google.com/store/account/subscriptions";
