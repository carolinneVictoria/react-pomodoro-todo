import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "../Settings/settings.module.css";
import pet from "./petscreen.module.css";
import { Pomi } from "../Pomi";
import { Narrator } from "../Narrator";
import { PetPortrait } from "../Pomi/PetPortrait";
import { PetCustomizer } from "../PetCustomizer";
import Dialog from "../Dialog";
import { IconShare } from "../Icons";
import { worldStyle } from "../../lib/pomi/appearance";
import { STAGES } from "../../lib/pet";
import { usePetScreen } from "../../hooks/usePetScreen";
import { useMediaQuery } from "../../hooks/useMediaQuery";

export const PetScreen = () => {
    const {
        care, gesture, takeCare, name, stage, pct, summary, nextMessage, shownLook, preview, setPicked,
        tab, openLook, openStages, close, photo, generating, takePhoto, closePhoto, share,
    } = usePetScreen();
    // no desktop o painel divide a tela com o bichinho; no celular abre em tela cheia
    const wide = useMediaQuery("(min-width: 961px)");
    // no desktop o painel fica sempre visível, começando na personalização
    const side = wide ? tab ?? "look" : null;

    const stagesPanel = (
        <div className={`${styles.form} ${pet.screen} ${pet.editorContent}`}>
            <h2><PomyoIcon name="pet" /> Estágios</h2>
            <ol className={pet.stages}>
                {STAGES.map((s, i) => (
                    <li key={s.name} className={i <= stage ? pet.reached : ""}>
                        <PetPortrait stage={i} size={96} />
                        <span>{i <= stage ? s.name : "???"}</span>
                        <small>{s.min === 0 ? "início" : `${s.min} pomodoros`}</small>
                    </li>
                ))}
            </ol>
        </div>
    );
    // fora do .form: os estilos dele alterariam as abas do personalizador
    const customizer = <PetCustomizer stage={stage} preview={preview} onPreview={setPicked} />;

    return (
        <>
        <div className={pet.layout} data-split={wide || undefined}>
        <div className={pet.main}>
        <div className={`${styles.form} ${pet.screen} ${pet.hero}`}>
            {care.away ? (
                <div className={pet.world} style={worldStyle(shownLook.scene, "tall")}>
                    <p className={pet.away}>{care.awayMessage}</p>
                </div>
            ) : (
                <>
                    <button type="button" className={pet.share} onClick={takePhoto} disabled={generating} aria-label="Gerar foto para compartilhar">
                        <IconShare />
                    </button>
                    <div className={pet.world} style={worldStyle(shownLook.scene, "tall")}>
                        {care.speech && <Narrator text={care.speech} className={pet.speech} />}
                        <Pomi
                            className={pet.portrait}
                            size={900}
                            stage={stage}
                            look={shownLook}
                            state={care.mood}
                            gesture={gesture}
                            label={`Fazer carinho em ${name}`}
                        />
                    </div>
                </>
            )}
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

        {care.enabled && !care.away && (
            <div className={pet.care}>
                {care.needs.map((need) => (
                    <div key={need.key}>
                        <small className={pet.small}>{need.label}</small>
                        <div className={pet.bar} role="meter" aria-label={need.label} aria-valuenow={need.value} aria-valuemin={0} aria-valuemax={100}>
                            <div style={{ width: `${need.value}%` }} />
                        </div>
                        <button type="button" onClick={() => takeCare(need)} disabled={!need.ready}>{stage < 3 && need.gesture === "eat" ? "Regar" : need.action}</button>
                    </div>
                ))}
            </div>
        )}

        <div className={`${styles.form} ${pet.screen} ${pet.actions}`}>
            <button type="button" aria-haspopup="dialog" aria-current={side ? side === "look" : undefined} onClick={openLook}><PomyoIcon name="palette" /> Personalizar</button>
            <button type="button" aria-haspopup="dialog" aria-current={side ? side === "stages" : undefined} onClick={openStages}><PomyoIcon name="pet" /> Estágios</button>
        </div>
        </div>

        {side && (
            <aside className={pet.side} aria-label={side === "look" ? "Personalizar" : "Estágios"}>
                {side === "stages" ? stagesPanel : customizer}
            </aside>
        )}
        </div>

        <Dialog isOpen={!wide && tab !== null} onClose={close} className={pet.editor}>
            {!wide && tab === "stages" && stagesPanel}
            {!wide && tab === "look" && (
                <div className={`${pet.editorContent} ${pet.editorLook}`}>
                    {!care.away && (
                        <div className={`${pet.world} ${pet.preview}`} style={worldStyle(shownLook.scene)}>
                            <Pomi className={pet.portrait} size={600} stage={stage} look={shownLook} label={`Fazer carinho em ${name}`} />
                        </div>
                    )}
                    {customizer}
                </div>
            )}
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
