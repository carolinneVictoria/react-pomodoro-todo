import { useLayoutEffect, useRef } from "react";
import type { PetLook } from "../lib/petLook";
import { floorTall } from "../lib/pomi/appearance";

const FEET = 0.89; // base do vaso dentro da caixa do pet
const DEPTH = 0.3; // quanto de chão aparece atrás da base, em alturas do pet

// Em telas baixas o horizonte do cenário fica atrás da base do pet e ele parece flutuar:
// sobe o horizonte (ampliando a imagem o necessário para continuar cobrindo a tela).
export function useFloorAlign(active: boolean, scene: PetLook["scene"], petAway: boolean) {
    const stage = useRef<HTMLDivElement>(null);
    const image = useRef<HTMLImageElement>(null);

    useLayoutEffect(() => {
        const box = stage.current;
        const img = image.current;
        if (!active || !box || !img) return;

        const align = () => {
            img.style.height = img.style.transform = "";
            const pet = box.querySelector<HTMLElement>("[data-pet]");
            if (!pet || !matchMedia("(orientation: portrait)").matches) return;
            const { top, height } = pet.getBoundingClientRect();
            const target = top + height * (FEET - DEPTH);
            const floor = floorTall[scene];
            const { clientWidth: width, clientHeight: full } = img;
            if (!height || floor * Math.max(full, (width * 16) / 9) <= target) return;
            const size = Math.max(full, (width * 16) / 9, (full - target) / (1 - floor));
            img.style.height = `${size}px`;
            img.style.transform = `translateY(${target - floor * size}px)`;
        };

        align();
        const observer = new ResizeObserver(align);
        observer.observe(box);
        window.addEventListener("resize", align);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", align);
        };
    }, [active, scene, petAway]);

    return { stage, image };
}
