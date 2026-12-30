import { usePomi } from '../../hooks/usePomi';
import type { PomiState } from '../../lib/pomi/pomi.js';
import type { PetLook } from '../../lib/petLook';

type PomiProps = {
    state?: PomiState;
    stage: number;
    look: PetLook;
    label: string;
    className?: string;
    onPet?: () => void;
};

export const Pomi = ({ state = 'idle', stage, look, label, className, onPet }: PomiProps) => {
    const wrapper = usePomi({ state, stage, look, label });

    // a altura mínima reserva o espaço enquanto o motor carrega
    return (
        <div ref={wrapper} data-pet className={className} style={{ aspectRatio: '1.58' }} onClick={onPet} />
    );
};
