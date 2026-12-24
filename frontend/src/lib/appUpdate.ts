import { AppUpdate, AppUpdateAvailability } from "@capawesome/capacitor-app-update";
import { isNative } from "./native";

// prioridade definida no lançamento (Play Developer API, 0 a 5): a partir daqui a atualização é obrigatória
const CRITICAL_PRIORITY = 4;

export type Update = { apply: () => void };

// A web já está desatualizada se o index.html publicado aponta para outro pacote
async function findWebUpdate(): Promise<Update | null> {
    const current = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')?.getAttribute("src");
    if (!current) return null; // em desenvolvimento não há pacote publicado
    const html = await (await fetch("/", { cache: "no-store" })).text();
    const latest = html.match(/src="([^"]*\/assets\/index-[^"]+\.js)"/)?.[1];
    return latest && latest !== current ? { apply: () => window.location.reload() } : null;
}

async function findPlayUpdate(): Promise<Update | null> {
    const info = await AppUpdate.getAppUpdateInfo();
    const critical = (info.updatePriority ?? 0) >= CRITICAL_PRIORITY;
    const update = async () => {
        if (info.immediateUpdateAllowed) await AppUpdate.performImmediateUpdate();
        else await AppUpdate.openAppStore();
    };
    // obrigatória interrompida no meio: o Play pede para retomar
    if (info.updateAvailability === AppUpdateAvailability.UPDATE_IN_PROGRESS) {
        await update();
        return null;
    }
    if (info.updateAvailability !== AppUpdateAvailability.UPDATE_AVAILABLE) return null;
    if (critical) {
        await update();
        return null;
    }
    return { apply: () => void update().catch(() => {}) };
}

// Falhas (sem rede, app instalado fora da Play) são silenciosas: o aviso é só um extra
export async function findUpdate(): Promise<Update | null> {
    try {
        return await (isNative ? findPlayUpdate() : findWebUpdate());
    } catch {
        return null;
    }
}
