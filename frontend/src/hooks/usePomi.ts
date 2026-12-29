import { useEffect, useRef, useState } from 'react';
import type { createPet, PomiGesture, PomiState } from '../lib/pomi/pomi.js';
import { toAppearance } from '../lib/pomi/appearance';
import type { PetLook } from '../lib/petLook';
import { useSettings } from './useSettings';

type Options = { onBusyChange?: (busy: boolean) => void; state: PomiState; stage: number; look: PetLook; label: string; celebrateKey: number; size?: number; gesture?: PomiGesture | null };

// ciclo de vida do motor 3D; devolve as refs do contêiner
export function usePomi({ state, stage, look, label, celebrateKey, size, gesture, onBusyChange }: Options) {
    const wrapper = useRef<HTMLDivElement>(null);
    const host = useRef<HTMLDivElement>(null);
    const pet = useRef<ReturnType<typeof createPet>>(null);
    const celebrated = useRef(celebrateKey);
    const [ready, setReady] = useState(false);
    const { sound } = useSettings();
    const appearance = JSON.stringify(toAppearance(stage, look));

    // o motor nasce já com o visual atual; sem isso ele pisca no padrão (Tomatão vermelho)
    const latest = useRef(appearance);
    useEffect(() => { latest.current = appearance; }, [appearance]);

    // carregado sob demanda: o Three.js não entra no bundle inicial
    useEffect(() => {
        let cancelled = false;
        // fora da tela o motor para de desenhar (ele ignora host.hidden)
        const observer = new IntersectionObserver(([entry]) => {
            if (host.current) host.current.hidden = !entry.isIntersecting;
        });
        import('../lib/pomi/pomi.js').then(({ createPet }) => {
            if (cancelled || !host.current) return;
            pet.current = createPet(host.current, { size, onBusyChange, appearance: JSON.parse(latest.current) });
            onBusyChange?.(false);
            observer.observe(wrapper.current!);
            setReady(true);
        });
        return () => {
            cancelled = true;
            observer.disconnect();
            pet.current?.destroy();
            pet.current = null;
        };
    }, [size, onBusyChange]);

    useEffect(() => {
        pet.current?.customize(JSON.parse(appearance), { feedback: true });
    }, [appearance, ready]);

    useEffect(() => {
        pet.current?.setMuted(!sound);
    }, [sound, ready]);

    // Claim the gesture before a simultaneous meter update can trigger a stretch.
    useEffect(() => {
        if (gesture) pet.current?.[gesture.name]();
    }, [gesture]);

    useEffect(() => {
        if (celebrateKey > celebrated.current) pet.current?.celebrate();
        celebrated.current = celebrateKey;
    }, [celebrateKey]);

    useEffect(() => {
        pet.current?.setState(state);
    }, [state, ready]);

    useEffect(() => {
        host.current?.querySelector('button')?.setAttribute('aria-label', label);
    }, [label, ready]);

    return { wrapper, host };
}
