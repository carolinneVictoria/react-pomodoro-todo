import { useEffect, useState, useRef, useCallback } from "react";
import { createPetCard, sharePetCard } from "../lib/sharePet";
import { isUnlocked, withItem, type LookItem } from "../lib/petLook";
import { STAGES, petDisplayName, petProgress } from "../lib/pet";
import { usePetLook } from "./usePetLook";
import { useSettings } from "./useSettings";
import { useTamagotchi } from "./useTamagotchi";
import { useTimer } from "./useTimer";
import type { PomiGesture } from "../lib/pomi/pomi.js";

export function usePetScreen() {
    const { petName } = useSettings();
    const { totalPomodoros } = useTimer();
    const progress = petProgress(totalPomodoros);
    const { stage } = progress;
    const care = useTamagotchi();
    const [gesture, setGesture] = useState<PomiGesture | null>(null);
    const locked = useRef(true);
    const [busy, setBusy] = useState(true);
    const onBusyChange = useCallback((value: boolean) => {
        locked.current = value;
        setBusy(value);
    }, []);
    const name = petDisplayName(petName);

    const { look, saved: savedLook, context, apply } = usePetLook();
    const [picked, setPicked] = useState<LookItem | null>(null);
    const [tab, setTab] = useState<"look" | "stages" | null>(null);
    const [generating, setGenerating] = useState(false);
    const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
    const takePhoto = async () => {
        setGenerating(true);
        try {
            const blob = await createPetCard({ look, stageIndex: stage, name, stage: STAGES[stage].name, total: totalPomodoros });
            setPhoto({ blob, url: URL.createObjectURL(blob) });
        } catch (error) {
            console.warn("Não foi possível gerar a foto", error);
        } finally {
            setGenerating(false);
        }
    };
    const closePhoto = () => {
        if (photo) URL.revokeObjectURL(photo.url);
        setPhoto(null);
    };
    const share = async () => {
        if (!photo) return;
        try {
            await sharePetCard(photo.blob, name);
        } catch (error) {
            console.warn("Compartilhamento não concluído", error); // inclui o cancelamento no Android
        }
    };
    // assinou (ou completou os pomodoros) durante a prévia: o item passa a valer
    const earned = picked && isUnlocked(picked, context) ? picked : null;
    const preview = earned ? null : picked;
    useEffect(() => {
        if (earned && savedLook[earned.category] !== earned.id) apply(earned);
    });

    const openSection = (next: "stages" | null) => {
        setTab(next);
        setPicked(null); // a prévia não continua fora do personalizador
    };
    const { next, remaining } = progress;
    const plural = remaining === 1 ? "pomodoro" : "pomodoros";

    return {
        care,
        gesture, busy, onBusyChange,
        takeCare: (need: (typeof care.needs)[number]) => {
            if (locked.current || !need.ready) return;
            onBusyChange(true);
            need.act();
            setGesture({ name: need.gesture, key: Date.now() });
        },
        name,
        stage,
        pct: progress.pct,
        summary: `${STAGES[stage].name} · ${totalPomodoros} ${totalPomodoros === 1 ? "pomodoro" : "pomodoros"}`,
        nextMessage: next ? `${remaining === 1 ? "Falta" : "Faltam"} ${remaining} ${plural} para virar ${next.name}` : "Chegou ao tamanho máximo! 🎉",
        shownLook: preview ? withItem(look, preview) : look,
        preview,
        setPicked,
        tab,
        openLook: () => setTab("look"),
        openStages: () => openSection("stages"),
        close: () => openSection(null),
        photo,
        generating,
        takePhoto,
        closePhoto,
        share,
    };
}
