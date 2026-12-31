import {companions} from "./companions/catalog";
import {headItems, faceItems} from "./accessories/catalog";
import { DEFAULT_LOOK, type LookCategory, type PetLook } from '../petLook';

// a posição de cada id é o índice no catálogo do motor 3D (pomi.js)
const ORDER: { [C in LookCategory]: PetLook[C][] } = {
    companion: companions.map(item => item.id),
    head: headItems.map(item => item.id),
    face: faceItems.map(item => item.id),
    palette: ['classic', 'peach', 'lavender', 'autumn', 'pomodoro', 'mint', 'blueberry', 'berry', 'cream'],
    expression: ['default', 'wink', 'sleepy', 'determined', 'sad', 'happy', 'surprise', 'shy', 'calm'],
    scene: ['none', 'garden', 'living', 'bedroom', 'beach', 'winter', 'night', 'woods', 'candy', 'rain', 'cosmos'],
};
const index = <C extends LookCategory>(category: C, look: PetLook) => Math.max(0, ORDER[category].indexOf(look[category]));

// o cenário fica por conta do app (worldUrl), por isso scene é sempre 0 no motor
export const toAppearance = (stage: number, look: PetLook = DEFAULT_LOOK) => ({
    stage,
    companion: look.companion ?? "none",
    lashes: stage === 5 && look.lashes === true,
    head: index('head', look),
    face: index('face', look),
    color: index('palette', look),
    expression: index('expression', look),
    environment: look.scene,
    scene: 0,
});

// Center the crop on the floor line, so it stays at the same relative
// height when cover trims the sky and foreground on wider screens.
const horizon: Record<PetLook['scene'], number> = {
    none: 50, garden: 42, living: 42, bedroom: 40, beach: 41, winter: 43,
    night: 40, woods: 34, candy: 37, rain: 39, cosmos: 38,
};

// where the floor meets the background in each tall image (fraction of its height)
export const floorTall: Record<PetLook['scene'], number> = {
    none: 0.5, garden: 0.39, living: 0.46, bedroom: 0.485, beach: 0.46, winter: 0.41,
    night: 0.36, woods: 0.4, candy: 0.385, rain: 0.37, cosmos: 0.37,
};

export const worldPosition = (scene: PetLook['scene']) => `center ${horizon[scene]}%`;

export const worldUrl = (scene: PetLook['scene'], shape: 'tall' | 'wide' = 'wide') => {
    const id = ORDER.scene.indexOf(scene);
    return id > 0 ? `${import.meta.env.BASE_URL}worlds/${id}-${shape}.webp` : null;
};

export const worldStyle = (scene: PetLook['scene'], shape: 'tall' | 'wide' = 'wide') => {
    const url = worldUrl(scene, shape);
    return url ? { background: `url("${url}") ${worldPosition(scene)} / cover no-repeat` } : undefined;
};
