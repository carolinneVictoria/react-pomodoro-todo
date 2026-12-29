import { useState } from "react";
import { DEFAULT_LOOK, isUnlocked, withItem, type LookCategory, type LookItem } from "../lib/petLook";
import { usePro } from "./usePro";
import { usePetLook } from "./usePetLook";
import { useSettings } from "./useSettings";

const CATEGORY_KEYS = Object.keys(DEFAULT_LOOK) as LookCategory[];

// preview: item bloqueado que aparece no retrato, mas não é salvo
export function usePetCustomizer(preview: LookItem | null, onPreview: (item: LookItem | null) => void) {
    const { look, saved, context, apply } = usePetLook();
    const { update } = useSettings();
    const { openPaywall } = usePro();
    const [category, setCategory] = useState<LookCategory>("head");

    const shown = preview ? withItem(look, preview) : look;
    const customized = CATEGORY_KEYS.some((key) => saved[key] !== DEFAULT_LOOK[key]);
    const missing = preview && typeof preview.unlock === "object" ? preview.unlock.pomodoros - context.total : 0;

    const choose = (item: LookItem) => {
        if (!isUnlocked(item, context)) return onPreview(item);
        onPreview(null);
        apply(item);
    };

    const reset = () => {
        onPreview(null);
        update({ petLook: DEFAULT_LOOK });
    };
    const isLocked = (item: LookItem) => !isUnlocked(item, context);

    return { look, shown, category, setCategory, customized, missing, choose, reset, isLocked, openPaywall };
}
