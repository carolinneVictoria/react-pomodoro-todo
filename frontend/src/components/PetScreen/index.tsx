import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "../Settings/settings.module.css";
import pet from "./petscreen.module.css";
import { Pomi } from "../Pomi";
import { PetPortrait } from "../Pomi/PetPortrait";
import { PetCustomizer } from "../PetCustomizer";
import Dialog from "../Dialog";
import { IconShare } from "../Icons";
import { worldStyle } from "../../lib/pomi/appearance";
import { STAGES } from "../../lib/pet";
import { usePetScreen } from "../../hooks/usePetScreen";

export const PetScreen = () => {
    const {
        name, stage, pct, summary, nextMessage, shownLook, preview, setPicked,
        tab, openLook, openStages, photo, generating, takePhoto, closePhoto, share,
    } = usePetScreen();

    return (
        <>
        <div className={pet.layout}>
        <div className={`${styles.form} ${pet.screen} ${pet.hero}`}>
            <button type="button" className={pet.share} onClick={takePhoto} disabled={generating} aria-label="Gerar foto para compartilhar">
                <IconShare />
            </button>
            <div className={pet.world} style={worldStyle(shownLook.scene, "tall")}>
                <Pomi
                    className={pet.portrait}
                    size={900}
                    stage={stage}
                    look={shownLook}
                    label={`Fazer carinho em ${name}`}
                />
            </div>
            <h2 className={pet.name}>{name}</h2>
            <p className={styles.hint}>{summary}</p>

            <div>
                <div className={pet.bar} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div style={{ width: `${pct}%` }} />
                </div>
                <small className={pet.small}>
                    {nextMessage}
                </small>
            </div>
        </div>

        <div className={pet.side}>
        <div className={`${styles.form} ${pet.screen}`}>
            <div className={pet.tabs}>
                <button type="button" aria-pressed={tab === "look"} onClick={openLook}><PomyoIcon name="palette" /> Personalizar</button>
                <button type="button" aria-pressed={tab === "stages"} onClick={openStages}><PomyoIcon name="pet" /> Estágios</button>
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
