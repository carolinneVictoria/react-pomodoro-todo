import { useEffect, useRef, useState } from 'react';
import type { createPet, PomiState } from './pomi.js';
import { toAppearance } from './appearance';
import { useSettings } from '../../hooks/useSettings';
import type { PetLook } from '../../lib/petLook';

type PomiProps = {
    state?: PomiState;
    stage: number;
    look: PetLook;
    label: string;
    size?: number; // resolução do desenho
    celebrateKey?: number; // comemora quando o valor aumenta
    className?: string;
    onPet?: () => void;
};

export const Pomi = ({ state = 'idle', stage, look, label, celebrateKey = 0, size, className, onPet }: PomiProps) => {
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
        import('./pomi.js').then(({ createPet }) => {
            if (cancelled || !host.current) return;
            pet.current = createPet(host.current, { size, appearance: JSON.parse(latest.current) });
            observer.observe(wrapper.current!);
            setReady(true);
        });
        return () => {
            cancelled = true;
            observer.disconnect();
            pet.current?.destroy();
            pet.current = null;
        };
    }, [size]);

    useEffect(() => {
        pet.current?.customize(JSON.parse(appearance), { feedback: true });
    }, [appearance, ready]);

    useEffect(() => {
        pet.current?.setMuted(!sound);
    }, [sound, ready]);

    useEffect(() => {
        pet.current?.setState(state);
    }, [state, ready]);

    useEffect(() => {
        if (celebrateKey > celebrated.current) pet.current?.celebrate();
        celebrated.current = celebrateKey;
    }, [celebrateKey]);

    useEffect(() => {
        host.current?.querySelector('button')?.setAttribute('aria-label', label);
    }, [label, ready]);

    // a altura mínima reserva o espaço enquanto o motor carrega
    return (
        <div ref={wrapper} className={className} style={{ aspectRatio: '1.58' }} onClick={onPet}>
            <div ref={host} />
        </div>
    );
};
