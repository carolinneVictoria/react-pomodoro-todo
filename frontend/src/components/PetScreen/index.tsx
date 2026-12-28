import { useEffect, useRef, useState } from "react";
import styles from "../Settings/settings.module.css";
import pet from "./petscreen.module.css";
import { PetPortrait } from "../Pet";
import { Scene } from "../Pet/scenes";
import { PetCustomizer } from "../PetCustomizer";
import Dialog from "../Dialog";
import { IconHanger, IconShare } from "../Icons";
import { createPetCard, sharePetCard } from "../../lib/sharePet";
import { usePetLook } from "../../hooks/usePetLook";
import { SCENE_VIEWBOX, isUnlocked, withItem, type LookItem } from "../../lib/petLook";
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
    const [customizing, setCustomizing] = useState(false);
    const portraitRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<SVGSVGElement>(null);
    const [generating, setGenerating] = useState(false);
    const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
    const takePhoto = async () => {
        const svg = portraitRef.current?.querySelector("svg");
        if (!svg) return;
        setGenerating(true);
        try {
            const blob = await createPetCard({ svg, scene: sceneRef.current, name, stage: STAGES[stage].name, total: totalPomodoros });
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
    const closeCustomizer = () => {
        setCustomizing(false);
        setPicked(null); // a prévia de item bloqueado não sobrevive ao fechamento
    };
    // assinou (ou completou os pomodoros) durante a prévia: o item passa a valer
    const earned = picked && isUnlocked(picked, context) ? picked : null;
    const preview = earned ? null : picked;
    useEffect(() => {
        if (earned && savedLook[earned.category] !== earned.id) apply(earned);
    });

    return (
        <>
        <div className={`${styles.form} ${pet.screen}`}>
            <button type="button" className={pet.customize} onClick={() => setCustomizing(true)} aria-label="Personalizar">
                <IconHanger />
            </button>
            <button type="button" className={pet.share} onClick={takePhoto} disabled={generating} aria-label="Gerar foto para compartilhar">
                <IconShare />
            </button>
            <div ref={portraitRef} className={pet.portrait}>
                <PetPortrait stage={stage} size={170} look={look} />
            </div>
            {/* cenário em tela cheia, usado só na foto */}
            {look.scene !== "none" && (
                <svg ref={sceneRef} viewBox={`${SCENE_VIEWBOX.x} ${SCENE_VIEWBOX.y} ${SCENE_VIEWBOX.w} ${SCENE_VIEWBOX.h}`} style={{ display: "none" }}>
                    <Scene id={look.scene} />
                </svg>
            )}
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

            <h3 className={pet.small}>Estágios</h3>
            <ol className={pet.stages}>
                {STAGES.map((s, i) => (
                    <li key={s.name} className={i <= stage ? pet.reached : ""}>
                        <span>{i <= stage ? s.name : "???"}</span>
                        <small>{s.min === 0 ? "início" : `${s.min} pomodoros`}</small>
                    </li>
                ))}
            </ol>
        </div>

        {/* fora do .form: os estilos dele alterariam o botão de fechar */}
        <Dialog isOpen={customizing} onClose={closeCustomizer} className={pet.sheet}>
            <div className={`${styles.form} ${pet.sheetContent}`}>
                <div className={pet.sheetPreview}>
                    <PetPortrait stage={stage} size={150} look={preview ? withItem(look, preview) : look} />
                </div>
                <PetCustomizer stage={stage} preview={preview} onPreview={setPicked} />
                <button type="button" className={pet.done} onClick={closeCustomizer}>Pronto</button>
            </div>
        </Dialog>

        <Dialog isOpen={photo !== null} onClose={closePhoto} className={pet.sheet}>
            <div className={`${styles.form} ${pet.sheetContent}`}>
                {photo && <img className={pet.photo} src={photo.url} alt={`Foto de ${name}`} />}
                <button type="button" className={pet.done} onClick={share}>Compartilhar</button>
            </div>
        </Dialog>
        </>
    );
};
