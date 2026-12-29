import { usePetPortrait } from '../../hooks/usePetPortrait';
import { worldStyle } from '../../lib/pomi/appearance';
import { DEFAULT_LOOK, type PetLook } from '../../lib/petLook';

// Retrato estático do Pomi (miniaturas, comemoração e primeiro acesso)
export const PetPortrait = ({ stage, size = 180, look = DEFAULT_LOOK }: { stage: number; size?: number; look?: PetLook }) => {
    const host = usePetPortrait(stage, size, look);

    return (
        <div
            ref={host}
            aria-hidden="true"
            style={{ width: size, maxWidth: '100%', aspectRatio: '1.24', borderRadius: 16, ...worldStyle(look.scene) }}
        />
    );
};
