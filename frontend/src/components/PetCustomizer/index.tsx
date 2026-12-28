import { useState } from "react";
import styles from "./petcustomizer.module.css";
import { PetPortrait } from "../Pet";
import { usePro } from "../../hooks/usePro";
import { usePetLook } from "../../hooks/usePetLook";
import { useSettings } from "../../hooks/useSettings";
import { DEFAULT_LOOK, LOOK_ITEMS, isUnlocked, withItem, type LookCategory, type LookItem } from "../../lib/petLook";

const CATEGORIES: { key: LookCategory; label: string }[] = [
    { key: "head", label: "Cabeça" },
    { key: "face", label: "Rosto" },
    { key: "palette", label: "Cores" },
    { key: "expression", label: "Expressão" },
    { key: "scene", label: "Cenário" },
];

type Props = {
    stage: number;
    // item bloqueado em prévia: aparece no retrato, mas não é salvo
    preview: LookItem | null;
    onPreview: (item: LookItem | null) => void;
};

export const PetCustomizer = ({ stage, preview, onPreview }: Props) => {
    const { look, saved, context, apply } = usePetLook();
    const { update } = useSettings();
    const { openPaywall } = usePro();
    const [category, setCategory] = useState<LookCategory>("head");

    const shown = preview ? withItem(look, preview) : look;
    const customized = CATEGORIES.some(({ key }) => saved[key] !== DEFAULT_LOOK[key]);
    const missing = preview && typeof preview.unlock === "object" ? preview.unlock.pomodoros - context.total : 0;

    const choose = (item: LookItem) => {
        if (!isUnlocked(item, context)) return onPreview(item);
        onPreview(null);
        apply(item);
    };

    return (
        <section className={styles.customizer} aria-labelledby="pet-customizer-title">
            <h3 id="pet-customizer-title">Personalizar</h3>
            <div role="status">
                {preview && (
                    <p className={styles.note}>
                        👀 Prévia de {preview.name}.{" "}
                        {preview.unlock === "pro"
                            ? "Exclusivo do Tomatinho Pro."
                            : `${missing === 1 ? "Falta 1 pomodoro" : `Faltam ${missing} pomodoros`} para liberar.`}
                    </p>
                )}
            </div>
            {preview?.unlock === "pro" && (
                <button type="button" onClick={openPaywall}>⭐ Desbloquear com o Tomatinho Pro</button>
            )}

            <div className={styles.tabs} role="tablist" aria-label="O que personalizar">
                {CATEGORIES.map(({ key, label }) => (
                    <button key={key} type="button" role="tab" aria-selected={category === key} className={styles.tab} onClick={() => setCategory(key)}>
                        {label}
                    </button>
                ))}
            </div>

            <div className={styles.grid} role="radiogroup" aria-label={CATEGORIES.find((c) => c.key === category)?.label}>
                {LOOK_ITEMS.filter((item) => item.category === category).map((item) => {
                    const locked = !isUnlocked(item, context);
                    const selected = shown[category] === item.id;
                    return (
                        <label key={item.id} className={styles.option}>
                            <input
                                type="radio"
                                name={`pet-${category}`}
                                className={styles.radio}
                                checked={selected}
                                onChange={() => choose(item)}
                                aria-label={locked ? `${item.name} (bloqueado)` : item.name}
                            />
                            <PetPortrait stage={stage} size={64} look={withItem(look, item)} />
                            <span className={styles.name}>{item.name}</span>
                            {(locked || selected) && <span className={styles.mark} aria-hidden>{locked ? "🔒" : "✓"}</span>}
                        </label>
                    );
                })}
            </div>

            {customized && (
                <button
                    type="button"
                    className={styles.reset}
                    onClick={() => {
                        onPreview(null);
                        update({ petLook: DEFAULT_LOOK });
                    }}
                >
                    Voltar ao visual original
                </button>
            )}
        </section>
    );
};
