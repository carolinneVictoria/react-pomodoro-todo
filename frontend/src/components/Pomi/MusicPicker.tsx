import { PomyoIcon } from "../Icons/PomyoIcon";
import { useMusic } from '../../hooks/useMusic';
import styles from './musicpicker.module.css';

const OPTIONS = [
    { key: 'off', icon: <PomyoIcon name="mute" />, label: 'Sem música' },
    { key: 'auto', icon: <PomyoIcon name="sparkle" />, label: 'Acompanhar cenário' },
    { key: 'summer', icon: <PomyoIcon name="sun" />, label: 'Verão' },
    { key: 'outono', icon: <PomyoIcon name="leaf" />, label: 'Outono' },
    { key: 'inverno', icon: <PomyoIcon name="winter" />, label: 'Inverno' },
    { key: 'noite', icon: <PomyoIcon name="moon" />, label: 'Noite' },
];

export const MusicPicker = ({ className }: { className?: string }) => {
    const { audio, choice, setChoice, src, playing } = useMusic();

    return (
        <>
            <button type="button" className={className} popoverTarget="music-menu" aria-label="Música" title="Música" data-playing={playing}>
                <PomyoIcon name="music" />
            </button>
            {/* popover nativo: fecha com Esc ou toque fora */}
            <div id="music-menu" popover="auto" className={styles.menu}>
                <h2>Música</h2>
                {OPTIONS.map((o) => (
                    <button key={o.key} type="button" aria-pressed={choice === o.key} onClick={() => setChoice(o.key)}>
                        <span aria-hidden>{o.icon}</span>
                        {o.label}
                    </button>
                ))}
            </div>
            <audio ref={audio} loop src={src} />
        </>
    );
};
