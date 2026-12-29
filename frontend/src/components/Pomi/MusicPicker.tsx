import { useMusic } from '../../hooks/useMusic';
import styles from './musicpicker.module.css';

const OPTIONS = [
    { key: 'off', icon: '🔇', label: 'Sem música' },
    { key: 'auto', icon: '✨', label: 'Acompanhar cenário' },
    { key: 'summer', icon: '☀️', label: 'Verão' },
    { key: 'outono', icon: '🍂', label: 'Outono' },
    { key: 'inverno', icon: '❄️', label: 'Inverno' },
];

export const MusicPicker = ({ className }: { className?: string }) => {
    const { audio, choice, setChoice, src, playing } = useMusic();

    return (
        <>
            <button type="button" className={className} popoverTarget="music-menu" aria-label="Música" title="Música" data-playing={playing}>
                🎵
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
