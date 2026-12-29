import { PomyoIcon } from "../Icons/PomyoIcon";
import Dialog from "../Dialog";
import { PetPortrait } from "../Pomi/PetPortrait";
import { useSettings } from "../../hooks/useSettings";
import { useTimer } from "../../hooks/useTimer";
import { usePetLook } from "../../hooks/usePetLook";
import { itemUnlockedAt } from "../../lib/petLook";
import styles from "../Settings/settings.module.css";
import { STAGES, petDisplayName } from "../../lib/pet";

// Comemoração quando o bichinho passa para o próximo estágio
export const EvolutionDialog = () => {
    const { evolvedTo, dismissEvolution } = useTimer();
    const { petName } = useSettings();
    const { look, apply } = usePetLook();
    const stage = evolvedTo ?? 0;
    const newItem = itemUnlockedAt(STAGES[stage].min);

    return (
        <Dialog isOpen={evolvedTo !== null} onClose={dismissEvolution}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
                <span aria-hidden style={{ fontSize: "2rem" }}><PomyoIcon name="sparkle" /></span>
                <h2>{petDisplayName(petName)} cresceu!</h2>
                <PetPortrait stage={stage} size={150} look={look} />
                <p>Agora é {stage === 0 || stage === 2 ? "uma" : "um"} <strong>{STAGES[stage].name}</strong>. Continue assim!</p>
                {newItem && (
                    <div className={styles.form} style={{ alignItems: "center" }}>
                        <p>Novo item liberado: <strong>{newItem.name}</strong> <PomyoIcon name="star" /></p>
                        <button
                            type="button"
                            onClick={() => {
                                apply(newItem);
                                dismissEvolution();
                            }}
                        >
                            Usar agora
                        </button>
                    </div>
                )}
            </div>
        </Dialog>
    );
};
