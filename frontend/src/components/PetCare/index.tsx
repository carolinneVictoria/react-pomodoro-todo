import { usePetActions } from "../../hooks/usePetActions";
import { formatCareWait } from "../../hooks/useTamagotchi";
import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "./petcare.module.css";

export function PetCare({ stage, onPet }: { stage: number; onPet?: () => void }) {
    const { care, busy, takeCare } = usePetActions();
    if (!care.enabled || care.away || !care.needs.length) return null;
    return (
        <section data-care="" className={styles.care} aria-label="Cuidados do Pomyo" aria-busy={busy}>
            {care.needs.map(need => {
                const pat = need.gesture === "pat";
                const water = need.gesture === "eat" && stage < 3;
                const action = water ? "Regar" : need.action;
                const label = water ? "Hidratação" : need.gesture === "eat" ? "Saciedade" : need.label;
                const wait = formatCareWait(need.minutesLeft);
                const icon = pat ? "heart" : water ? "water" : need.gesture === "play" ? "ball" : "cookie";
                return (
                    <div key={need.key} className={styles.need} data-kind={need.gesture}>
                        <button type="button" disabled={busy || !need.ready}
                            aria-label={need.ready ? action : `${action} em ${wait}`}
                            onClick={() => { if (takeCare(need) && pat) onPet?.(); }}>
                            <PomyoIcon name={icon} />
                            {need.ready ? action : `Em ${wait}`}
                        </button>
                        <div className={styles.status} title={label}>
                            <div className={styles.track} role="meter" aria-label={label}
                                aria-valuemin={0} aria-valuemax={100} aria-valuenow={need.value}>
                                <div style={{ width: `${need.value}%` }} />
                            </div>
                            <span data-full={need.value === 100}>{need.value}%</span>
                        </div>
                    </div>
                );
            })}
        </section>
    );
}
