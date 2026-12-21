import Dialog from "../Dialog";
import { PetPortrait } from "../Pet";
import { useSettings } from "../../hooks/useSettings";
import { useTimer } from "../../hooks/useTimer";
import { STAGES, petDisplayName } from "../../lib/pet";

// Comemoração quando o bichinho passa para o próximo estágio
export const EvolutionDialog = () => {
    const { evolvedTo, dismissEvolution } = useTimer();
    const { petName } = useSettings();
    const stage = evolvedTo ?? 0;

    return (
        <Dialog isOpen={evolvedTo !== null} onClose={dismissEvolution}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
                <span aria-hidden style={{ fontSize: "2rem" }}>🎉</span>
                <h2>{petDisplayName(petName)} cresceu!</h2>
                <PetPortrait stage={stage} size={150} />
                <p>Agora é {stage === 0 ? "uma" : "um"} <strong>{STAGES[stage].name}</strong>. Continue assim!</p>
            </div>
        </Dialog>
    );
};
