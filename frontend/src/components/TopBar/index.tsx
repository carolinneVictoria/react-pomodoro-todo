import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "./topbar.module.css";
import { MusicPicker } from "../Pomi/MusicPicker";
import { useSettings } from "../../hooks/useSettings";
import { NAV_ITEMS, SETTINGS_ITEMS, isSettings, type View } from "./items";

type Props = { view: View; onSelect: (view: View) => void };

export const TopBar = ({ view, onSelect }: Props) => {
    const { sound, update } = useSettings();

    return (
        <header className={styles.top} data-home={view === "timer"}>
            <h1>
                <button className={styles.logo} type="button" aria-label="Pomyo • Voltar ao foco" onClick={() => onSelect("timer")}>
                    <PomyoIcon name="tomato" /> Pomyo
                </button>
            </h1>
            <nav className={styles.nav} aria-label="Menu principal">
                {NAV_ITEMS.map((item) => (
                    <button key={item.key} type="button" aria-current={view === item.key ? "page" : undefined} onClick={() => onSelect(item.key)}>
                        <span aria-hidden><PomyoIcon name={item.key} /></span> {item.label}
                    </button>
                ))}
            </nav>
            <div className={styles.actions}>
                <MusicPicker className={styles.round} />
                <button type="button" className={styles.round} onClick={() => update({ sound: !sound })} aria-pressed={!sound} aria-label="Silenciar efeitos e alertas">
                    <PomyoIcon name={sound ? "sound" : "mute"} />
                </button>
                <button type="button" className={styles.round} onClick={() => onSelect("time")} aria-current={isSettings(view) ? "page" : undefined} aria-label="Configurações"><PomyoIcon name="settings" /></button>
            </div>
        </header>
    );
};

export const SettingsTabs = ({ view, onSelect }: Props) => (
    <nav className={styles.tabs} aria-label="Configurações">
        {SETTINGS_ITEMS.map((item) => (
            <button key={item.key} type="button" aria-current={view === item.key ? "page" : undefined} onClick={() => onSelect(item.key)}>
                {item.key === "pro" && <PomyoIcon name="star" />} {item.label}
            </button>
        ))}
    </nav>
);
