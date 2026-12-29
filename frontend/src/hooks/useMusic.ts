import { useEffect, useRef, useState } from 'react';
import { usePetLook } from './usePetLook';
import type { PetLook } from '../lib/petLook';

const SCENE_TRACK: Record<PetLook['scene'], string> = {
    none: 'outono', garden: 'summer', living: 'outono', bedroom: 'inverno', beach: 'summer', winter: 'inverno', night: 'noite',
    woods: 'outono', candy: 'summer', rain: 'inverno', cosmos: 'noite',
};

// começa sempre desligada: o navegador só libera áudio após um toque
export function useMusic() {
    const { look } = usePetLook();
    const [choice, setChoice] = useState('off');
    const audio = useRef<HTMLAudioElement>(null);
    const track = choice === 'auto' ? SCENE_TRACK[look.scene] : choice;

    useEffect(() => {
        const player = audio.current!;
        if (track === 'off') return player.pause();
        player.dataset.pomyoMusic = 'true';
        player.volume = 0.42;
        let active = true;
        player.play().catch(() => {
            if (active) setChoice('off');
        });
        return () => {
            active = false;
            player.pause();
        };
    }, [track]);

    const src = track === 'off' ? undefined : `${import.meta.env.BASE_URL}music/${track}.mp3?v=2`;
    return { audio, choice, setChoice, src, playing: track !== 'off' };
}
