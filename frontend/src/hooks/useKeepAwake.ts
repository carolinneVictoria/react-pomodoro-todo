import { useEffect } from "react";
import { isNative, setNativeKeepAwake } from "../lib/native";
import { keepAwakeSupported } from "../lib/keepAwake";

export function useKeepAwake(on: boolean) {
    useEffect(() => {
        if (!on || !keepAwakeSupported) return;
        if (isNative) {
            setNativeKeepAwake(true);
            return () => setNativeKeepAwake(false);
        }
        let lock: WakeLockSentinel | null = null;
        let active = true;
        // o navegador solta o bloqueio quando a aba fica oculta: pede de novo ao voltar
        const acquire = async () => {
            if (document.visibilityState !== "visible") return;
            try {
                const next = await navigator.wakeLock.request("screen");
                if (active) lock = next;
                else void next.release();
            } catch {
                /* recusado (ex.: economia de bateria) */
            }
        };
        void acquire();
        document.addEventListener("visibilitychange", acquire);
        return () => {
            active = false;
            document.removeEventListener("visibilitychange", acquire);
            void lock?.release().catch(() => {});
        };
    }, [on]);
}
