import { collectionsFor, collectionFor } from "../lib/pomi/accessories/collections";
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

    const [selectedCollection, select] = useState(() => {
        if (look.head !== "none") return collectionFor("head", look.head).id;
        if (look.face !== "none") return collectionFor("face", look.face).id;
        return "basic";
    });
    const slot = category === "face" ? "face" : "head";
    const collections = collectionsFor(slot);
    const active = collections.find(group => group.id === selectedCollection) ?? collections[0];
    const collection = active.id;
    const setCollection = (id: string) => {
        onPreview(null);
        select(id);
    };
    const cycle = (step: number) => {
        const index = collections.findIndex(group => group.id === collection);
        setCollection(collections[(index + step + collections.length) % collections.length].id);
    };
    const choices = LOOK_ITEMS.filter(item => item.category === category);
    const removable = category === "head" || category === "face";
    const none = removable || category === "companion" ? choices.find(item => item.id === "none") : undefined;
    const items = removable ? choices.filter(item => active[slot].includes(item.id)) : choices.filter(item => item !== none);

    const shown = preview ? withItem(look, preview) : look;
    const setLashes = (lashes: boolean) => update({ petLook: { ...saved, lashes } });
    const customized = !!saved.lashes || CATEGORY_KEYS.some((key) => saved[key] !== DEFAULT_LOOK[key]);
    const missing = preview && typeof preview.unlock === "object" ? preview.unlock.pomodoros - context.total : 0;

    const choose = (item: LookItem) => {
        if (!isUnlocked(item, context)) return onPreview(item);
        onPreview(null);
        apply(item);
    };

    const reset = () => {
        onPreview(null);
        select("basic");
        update({ petLook: DEFAULT_LOOK });
    };
    const isLocked = (item: LookItem) => !isUnlocked(item, context);

    return { setLashes, none, items, collections, collection, setCollection, cycle, look, shown, category, setCategory, customized, missing, choose, reset, isLocked, openPaywall };
}
