import { useCallback, useRef, useState } from "react";
import type { PomiGesture } from "../lib/pomi/pomi.js";
import { useTamagotchi } from "./useTamagotchi";

// Both screens use the same saved needs. The animation lock belongs to the mounted pet.
export function usePetActions() {
    const care = useTamagotchi();
    const [gesture, setGesture] = useState<PomiGesture | null>(null);
    const locked = useRef(true);
    const [busy, setBusy] = useState(true);
    const onBusyChange = useCallback((value: boolean) => {
        locked.current = value;
        setBusy(value);
    }, []);

    function takeCare(need: (typeof care.needs)[number] | "pat") {
        if (locked.current || care.away || (need !== "pat" && !need.ready)) return false;
        onBusyChange(true);
        if (need !== "pat") need.act();
        setGesture({ name: need === "pat" ? "pat" : need.gesture, key: Date.now() });
        return true;
    }

    return { care, gesture, busy, onBusyChange, takeCare };
}
