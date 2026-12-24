import { usePro } from "./usePro";
import { useSettings } from "./useSettings";
import { useTimer } from "./useTimer";
import { resolveLook, withItem, type LookItem } from "../lib/petLook";

export function usePetLook() {
    const { petLook, update } = useSettings();
    const { isPro } = usePro();
    const { totalPomodoros } = useTimer();
    const context = { isPro, total: totalPomodoros };

    return {
        context,
        saved: petLook,
        look: resolveLook(petLook, context),
        apply: (item: LookItem) => update({ petLook: withItem(petLook, item) }),
    };
}
