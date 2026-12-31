import { collections, collectionFor } from "../lib/pomi/accessories/collections";
import { useState } from "react";
import { LOOK_ITEMS, DEFAULT_LOOK, isUnlocked, withItem, type LookCategory, type LookItem } from "../lib/petLook";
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

    const [collection, select] = useState(() => {
        if (look.head !== "none") return collectionFor("head", look.head).id;
        if (look.face !== "none") return collectionFor("face", look.face).id;
        return collections.find(group => group.id === look.scene)?.id ?? "classic";
    });
    const setCollection = (id: string) => {
        onPreview(null);
        select(id);
    };
    const cycle = (step: number) => {
        const index = collections.findIndex(group => group.id === collection);
        setCollection(collections[(index + step + collections.length) % collections.length].id);
    };
    const items = LOOK_ITEMS.filter(item => item.category === category &&
        ((category !== "head" && category !== "face") || item.id === "none" || collectionFor(category, item.id).id === collection));

    const shown = preview ? withItem(look, preview) : look;
    const customized = CATEGORY_KEYS.some((key) => saved[key] !== DEFAULT_LOOK[key]);
    const missing = preview && typeof preview.unlock === "object" ? preview.unlock.pomodoros - context.total : 0;

    const choose = (item: LookItem) => {
        if (!isUnlocked(item, context)) return onPreview(item);
        onPreview(null);
        apply(item);
        if (item.category === "scene") select(item.id === "none" ? "classic" : item.id);
    };

    const reset = () => {
        onPreview(null);
        select("classic");
        update({ petLook: DEFAULT_LOOK });
    };
    const isLocked = (item: LookItem) => !isUnlocked(item, context);

    return { items, collections, collection, setCollection, cycle, look, shown, category, setCategory, customized, missing, choose, reset, isLocked, openPaywall };
}
