import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "./petcustomizer.module.css";
import { PetPortrait } from "../Pomi/PetPortrait";
import { Select } from "../Select";
import { usePetCustomizer } from "../../hooks/usePetCustomizer";
import { withItem, type LookCategory, type LookItem } from "../../lib/petLook";

const CATEGORIES: { key: LookCategory; label: string }[] = [
    { key: "head", label: "Cabeça" },
    { key: "face", label: "Rosto" },
    { key: "palette", label: "Cores" },
    { key: "expression", label: "Expressão" },
    { key: "scene", label: "Cenário" },
    { key: "companion", label: "Amigos" },
];

type Props = {
    stage: number;
    // item bloqueado em prévia: aparece no retrato, mas não é salvo
    preview: LookItem | null;
    onPreview: (item: LookItem | null) => void;
};

export const PetCustomizer = ({ stage, preview, onPreview }: Props) => {
    const { setLashes, none, items, collections, collection, setCollection, cycle, look, shown, category, setCategory, customized, missing, choose, reset, isLocked, openPaywall } = usePetCustomizer(preview, onPreview);

    return (
        <section className={styles.customizer} aria-label="Personalizar">
            <div className={styles.tabs} role="tablist" aria-label="O que personalizar">
                {CATEGORIES.map(({ key, label }) => (
                    <button key={key} type="button" role="tab" aria-selected={category === key} className={styles.tab} onClick={() => { onPreview(null); setCategory(key); }}>
                        <PomyoIcon name={key} /> {label}
                    </button>
                ))}
            </div>

            {(category === "head" || category === "face") && (
                <div className={styles.collection}>
                    <button type="button" aria-label="Coleção anterior" onClick={() => cycle(-1)}>‹</button>
                    <Select
                        label="Coleção"
                        hideLabel
                        value={collection}
                        options={collections.map(group => ({ value: group.id, label: group.name }))}
                        onChange={setCollection}
                    />
                    <button type="button" aria-label="Próxima coleção" onClick={() => cycle(1)}>›</button>
                    {none && (
                        <button className={styles.remove} type="button" disabled={shown[category] === "none"} onClick={() => choose(none)}>
                            Remover
                        </button>
                    )}
                </div>
            )}

            {category === "companion" && none && (
                <button className={styles.reset} type="button" disabled={shown.companion === "none"} onClick={() => choose(none)}>
                    Sem companheiro
                </button>
            )}

            {category === "expression" && stage === 5 && (
                <div className={styles.lashes} role="group" aria-label="Cílios">
                    {[false, true].map(value => (
                        <button type="button" key={String(value)} aria-pressed={!!look.lashes === value} onClick={() => setLashes(value)}>
                            {value ? "Com cílios" : "Sem cílios"}
                        </button>
                    ))}
                </div>
            )}

            <div className={styles.grid} data-category={category} data-small={stage < 3 && category !== "palette"} role="radiogroup" aria-label={CATEGORIES.find((c) => c.key === category)?.label}>
                {items.map((item) => {
                    const locked = isLocked(item);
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
                            <PetPortrait friendOnly={category === "companion"} stage={category === "palette" ? 5 : stage} size={112} look={withItem(look, item)} />
                            <span className={styles.name}>{item.name}</span>
                            {(locked || selected) && <span className={styles.mark} data-locked={locked} aria-hidden><PomyoIcon name={locked ? "lock" : "check"} /></span>}
                        </label>
                    );
                })}
            </div>

            {customized && (
                <button
                    type="button"
                    className={styles.reset}
                    onClick={reset}
                >
                    Voltar ao visual original
                </button>
            )}
            <div className={styles.notice} role="status" aria-atomic="true">
                {preview && (
                    <div className={styles.note}>
                        <PomyoIcon name="eye" />
                        <div>
                            <strong>Prévia de {preview.name}.</strong>{" "}
                            {preview.unlock === "pro" ? (
                                <button type="button" onClick={openPaywall}>Desbloquear<span className={styles.extra}> com o Pomyo Pro</span></button>
                            ) : (
                                <span>{missing === 1 ? "Falta 1 pomodoro" : `Faltam ${missing} pomodoros`}<span className={styles.extra}> para liberar</span>.</span>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};
