import { usePomi } from '../../hooks/usePomi';
import type { PomiGesture, PomiState } from '../../lib/pomi/pomi.js';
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
    onBusyChange?: (busy: boolean) => void;
    gesture?: PomiGesture | null;
};

export const Pomi = ({ state = 'idle', stage, look, label, celebrateKey = 0, size, className, onPet, gesture, onBusyChange }: PomiProps) => {
    const { wrapper, host } = usePomi({ state, stage, look, label, celebrateKey, size, gesture, onBusyChange });

    // a altura mínima reserva o espaço enquanto o motor carrega
    return (
        <div ref={wrapper} className={className} style={{ aspectRatio: '1.58' }} onClick={onPet}>
            <div ref={host} />
        </div>
    );
};
