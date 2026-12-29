import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { createPet } from "../lib/pomi/pomi.js";
import { useTamagotchi } from "./useTamagotchi";
import { useTimer } from "./useTimer";
import { useSettings } from "./useSettings";

// One movable canvas preserves the current pose and the engine's input lock.
export function usePetController() {
    const care = useTamagotchi();
    const { completedFocuses, evolvedTo } = useTimer();
    const { sound } = useSettings();
    const [host] = useState(() => document.createElement("div"));
    const [engine, setEngine] = useState<ReturnType<typeof createPet> | null>(null);
    const [busy, setBusy] = useState(false);
    const [visible, setVisible] = useState(false);
    const celebrated = useRef(0);
    const pat = useRef<(() => void) | undefined>(undefined);
    useLayoutEffect(() => {
        pat.current = care.away ? undefined : care.needs.find(need => need.gesture === "pat")?.act;
    }, [care]);

    useEffect(() => {
        let cancelled = false;
        let instance: ReturnType<typeof createPet> | undefined;
        import("../lib/pomi/pomi.js").then(({ createPet }) => {
            if (cancelled) return;
            host.hidden = true;
            instance = createPet(host, { size: 900, muted: true, onPat: () => pat.current?.(), onBusyChange: setBusy });
            setEngine(instance);
        });
        return () => {
            cancelled = true;
            instance?.destroy();
        };
    }, [host]);

    useEffect(() => { engine?.setLonely(care.lonely); }, [engine, care.lonely]);
    useEffect(() => { engine?.setMuted(!sound); }, [engine, sound]);

    useEffect(() => {
        function celebrate() {
            if (!engine || busy || !visible || host.hidden || !host.isConnected || document.hidden ||
                evolvedTo !== null || completedFocuses <= celebrated.current) return;
            if (engine.celebrate()) celebrated.current = completedFocuses;
        }
        celebrate();
        document.addEventListener("visibilitychange", celebrate);
        return () => document.removeEventListener("visibilitychange", celebrate);
    }, [engine, host, busy, visible, completedFocuses, evolvedTo]);

    function takeCare(need: (typeof care.needs)[number]) {
        if (!engine || busy || care.away || !need.ready) return false;
        // Commit a need only after the engine has accepted the input.
        if (!engine[need.gesture]()) return false;
        if (need.gesture !== "pat") need.act();
        return true;
    }

    return { care, host, engine, setVisible, busy: !engine || busy, takeCare };
}

export const PetContext = createContext<ReturnType<typeof usePetController> | null>(null);

export function usePetActions() {
    const actions = useContext(PetContext);
    if (!actions) throw new Error("PetContext ausente");
    return actions;
}
