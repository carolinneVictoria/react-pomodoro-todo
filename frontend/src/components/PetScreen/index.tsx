import { useEffect, useState } from "react";
import styles from "../Settings/settings.module.css";
import pet from "./petscreen.module.css";
import { Pomi } from "../Pomi";
import { PetPortrait } from "../Pomi/PetPortrait";
import { worldStyle } from "../Pomi/appearance";
import { PetCustomizer } from "../PetCustomizer";
import Dialog from "../Dialog";
import { IconShare } from "../Icons";
import { createPetCard, sharePetCard } from "../../lib/sharePet";
import { usePetLook } from "../../hooks/usePetLook";
import { isUnlocked, withItem, type LookItem } from "../../lib/petLook";
import { useSettings } from "../../hooks/useSettings";
import { useTimer } from "../../hooks/useTimer";
import { STAGES, petDisplayName, petProgress } from "../../lib/pet";

export const PetScreen = () => {
    const { petName } = useSettings();
    const { totalPomodoros } = useTimer();
    const { stage, next, remaining, pct } = petProgress(totalPomodoros);
    const name = petDisplayName(petName);

    const { look, saved: savedLook, context, apply } = usePetLook();
    const [picked, setPicked] = useState<LookItem | null>(null);
    const [tab, setTab] = useState<"look" | "stages">("look");
    const [generating, setGenerating] = useState(false);
    const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
    const takePhoto = async () => {
        setGenerating(true);
        try {
            const blob = await createPetCard({ look, stageIndex: stage, name, stage: STAGES[stage].name, total: totalPomodoros });
            setPhoto({ blob, url: URL.createObjectURL(blob) });
        } catch (error) {
            console.warn("Não foi possível gerar a foto", error);
        } finally {
            setGenerating(false);
        }
    };
    const closePhoto = () => {
        if (photo) URL.revokeObjectURL(photo.url);
        setPhoto(null);
    };
    const share = async () => {
        if (!photo) return;
        try {
            await sharePetCard(photo.blob, name);
        } catch (error) {
            console.warn("Compartilhamento não concluído", error); // inclui o cancelamento no Android
        }
    };
    // assinou (ou completou os pomodoros) durante a prévia: o item passa a valer
    const earned = picked && isUnlocked(picked, context) ? picked : null;
    const preview = earned ? null : picked;
    useEffect(() => {
        if (earned && savedLook[earned.category] !== earned.id) apply(earned);
    });

    return (
        <>
        <div className={pet.layout}>
        <div className={`${styles.form} ${pet.screen} ${pet.hero}`}>
            <button type="button" className={pet.share} onClick={takePhoto} disabled={generating} aria-label="Gerar foto para compartilhar">
                <IconShare />
            </button>
            <div className={pet.world} style={worldStyle((preview ? withItem(look, preview) : look).scene, "tall")}>
                <Pomi
                    className={pet.portrait}
                    size={900}
                    stage={stage}
                    look={preview ? withItem(look, preview) : look}
                    label={`Fazer carinho em ${name}`}
                />
            </div>
            <h2 className={pet.name}>{name}</h2>
            <p className={styles.hint}>{STAGES[stage].name} · {totalPomodoros} {totalPomodoros === 1 ? "pomodoro" : "pomodoros"}</p>

            <div>
                <div className={pet.bar} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div style={{ width: `${pct}%` }} />
                </div>
                <small className={pet.small}>
                    {next ? `${remaining === 1 ? "Falta" : "Faltam"} ${remaining} ${remaining === 1 ? "pomodoro" : "pomodoros"} para virar ${next.name}` : "Chegou ao tamanho máximo! 🎉"}
                </small>
            </div>

        </div>

        <div className={pet.side}>
        <div className={`${styles.form} ${pet.screen}`}>
            <div className={pet.tabs}>
                <button type="button" aria-pressed={tab === "look"} onClick={() => setTab("look")}>Personalizar</button>
                <button type="button" aria-pressed={tab === "stages"} onClick={() => { setTab("stages"); setPicked(null); }}>Estágios</button>
            </div>

            {tab === "stages" && (
                <ol className={pet.stages}>
                    {STAGES.map((s, i) => (
                        <li key={s.name} className={i <= stage ? pet.reached : ""}>
                            <PetPortrait stage={i} size={96} />
                            <span>{i <= stage ? s.name : "???"}</span>
                            <small>{s.min === 0 ? "início" : `${s.min} pomodoros`}</small>
                        </li>
                    ))}
                </ol>
            )}
        </div>

        {/* fora do .form: os estilos dele alterariam as abas do personalizador */}
        {tab === "look" && <PetCustomizer stage={stage} preview={preview} onPreview={setPicked} />}
        </div>
        </div>

        <Dialog isOpen={photo !== null} onClose={closePhoto} className={pet.sheet}>
            <div className={`${styles.form} ${pet.sheetContent}`}>
                {photo && <img className={pet.photo} src={photo.url} alt={`Foto de ${name}`} />}
                <button type="button" className={pet.done} onClick={share}>Compartilhar</button>
            </div>
        </Dialog>
        </>
    );
};
