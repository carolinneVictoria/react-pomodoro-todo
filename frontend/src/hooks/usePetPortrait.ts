import { useEffect, useRef } from 'react';
import { toAppearance } from '../lib/pomi/appearance';
import type { PetLook } from '../lib/petLook';

// desenha o Pomi parado dentro do elemento da ref
export function usePetPortrait(stage: number, size: number, look: PetLook, friendOnly = false) {
    const host = useRef<HTMLDivElement>(null);
    const appearance = JSON.stringify(toAppearance(stage, look));

    useEffect(() => {
        let cancelled = false;
        let pet: { destroy(): void } | undefined;
        import('../lib/pomi/pomi.js').then(({ createPet }) => {
            if (cancelled || !host.current) return;
            pet = createPet(host.current, { still: true, friendOnly, size: Math.max(176, size * 2), appearance: JSON.parse(appearance) });
        });
        return () => {
            cancelled = true;
            pet?.destroy();
        };
    }, [appearance, size, friendOnly]);

    return host;
}
