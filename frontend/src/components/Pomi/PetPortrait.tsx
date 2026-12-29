import { useEffect, useRef } from 'react';
import { toAppearance, worldStyle } from './appearance';
import { DEFAULT_LOOK, type PetLook } from '../../lib/petLook';

// Retrato estático do Pomi (miniaturas, comemoração e primeiro acesso)
export const PetPortrait = ({ stage, size = 180, look = DEFAULT_LOOK }: { stage: number; size?: number; look?: PetLook }) => {
    const host = useRef<HTMLDivElement>(null);
    const appearance = JSON.stringify(toAppearance(stage, look));

    useEffect(() => {
        let cancelled = false;
        let pet: { destroy(): void } | undefined;
        import('./pomi.js').then(({ createPet }) => {
            if (cancelled || !host.current) return;
            pet = createPet(host.current, { still: true, size: Math.max(176, size * 2), appearance: JSON.parse(appearance) });
        });
        return () => {
            cancelled = true;
            pet?.destroy();
        };
    }, [appearance, size]);

    return (
        <div
            ref={host}
            aria-hidden="true"
            style={{ width: size, maxWidth: '100%', aspectRatio: '1.24', borderRadius: 16, ...worldStyle(look.scene) }}
        />
    );
};
