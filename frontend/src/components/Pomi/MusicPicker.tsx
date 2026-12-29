import { useEffect, useRef, useState } from 'react';
import { usePetLook } from '../../hooks/usePetLook';
import type { PetLook } from '../../lib/petLook';
import styles from './musicpicker.module.css';

const SCENE_TRACK: Record<PetLook['scene'], string> = {
    none: 'outono', garden: 'summer', living: 'outono', bedroom: 'inverno', beach: 'summer', winter: 'inverno',
};

const OPTIONS = [
    { key: 'off', icon: '🔇', label: 'Sem música' },
    { key: 'auto', icon: '✨', label: 'Acompanhar cenário' },
    { key: 'summer', icon: '☀️', label: 'Verão' },
    { key: 'outono', icon: '🍂', label: 'Outono' },
    { key: 'inverno', icon: '❄️', label: 'Inverno' },
];

// começa sempre desligada: o navegador só libera áudio após um toque
export const MusicPicker = ({ className }: { className?: string }) => {
    const { look } = usePetLook();
    const [choice, setChoice] = useState('off');
    const audio = useRef<HTMLAudioElement>(null);
    const track = choice === 'auto' ? SCENE_TRACK[look.scene] : choice;

    useEffect(() => {
        const player = audio.current!;
        if (track === 'off') return player.pause();
        player.volume = 0.42;
        player.play().catch(() => setChoice('off'));
    }, [track]);

    return (
        <>
            <button type="button" className={className} popoverTarget="music-menu" aria-label="Música" title="Música" data-playing={track !== 'off'}>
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
            <audio ref={audio} loop src={track === 'off' ? undefined : `${import.meta.env.BASE_URL}music/${track}.mp3`} />
        </>
    );
};
