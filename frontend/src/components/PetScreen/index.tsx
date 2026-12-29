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
        care, gesture, busy, onBusyChange, takeCare, name, stage, pct, summary, nextMessage, shownLook, preview, setPicked,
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
        <div className={`${pet.screen} ${pet.hero}`}>
            {care.away ? (
                <div className={pet.world} style={worldStyle(shownLook.scene, "tall")}>
                    <p className={pet.away}>{care.awayMessage}</p>
                </div>
            ) : (
                <>
                    <div className={pet.world} style={worldStyle(shownLook.scene, "tall")}>
                    <button type="button" className={pet.share} onClick={takePhoto} disabled={generating} aria-label="Gerar foto para compartilhar">
                        <IconShare />
                    </button>
                        {care.speech && <Narrator text={care.speech} className={pet.speech} />}
                        <Pomi
                            className={stage < 3 ? `${pet.portrait} ${pet.potted}` : pet.portrait}
                            size={900}
                            stage={stage}
                            look={shownLook}
                            state={care.mood}
                            gesture={gesture}
                            onBusyChange={onBusyChange}
                            label={`Fazer carinho em ${name}`}
                        />
                    </div>
                </>
            )}
            <div className={pet.profile}>
                <h2 className={pet.name}>{name}</h2>
                <p className={pet.summary}>{summary}</p>
                <div className={pet.bar} role="progressbar" aria-label="Evolução" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div style={{ width: `${pct}%` }} />
                </div>
                <small className={pet.small}>{nextMessage}</small>
            </div>
        </div>

        {care.enabled && !care.away && (
            <div className={pet.care} aria-busy={busy}>
                {care.needs.map((need) => {
                    const water = stage < 3 && need.gesture === "eat";
                    const label = need.gesture === "play" ? "Diversão" : water ? "Hidratação" : "Saciedade";
                    const action = water ? "Regar" : need.action;
                    const minutes = need.minutesLeft;
                    const wait = minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, "0")}`;
                    return (
                        <div key={need.key} className={pet.need} data-kind={need.gesture}>
                            <div className={pet.caption}>{label}<span>{need.value}%</span></div>
                            <div className={pet.bar} role="meter" aria-label={label} aria-valuenow={need.value} aria-valuemin={0} aria-valuemax={100}>
                                <div style={{ width: `${need.value}%` }} />
                            </div>
                            <button type="button" onClick={() => takeCare(need)} disabled={busy || !need.ready}
                                aria-label={need.ready ? action : `${action} em ${wait}`}>
                                <PomyoIcon name={need.ready ? (water ? "water" : need.gesture === "eat" ? "cookie" : "ball") : "timer"} />
                                {need.ready ? action : `Em ${wait}`}
                            </button>
                        </div>
                    );
                })}
            </div>
        )}

        <div className={`${pet.screen} ${pet.actions}`}>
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
