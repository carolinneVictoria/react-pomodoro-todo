import { DEFAULT_LOOK, type LookCategory, type PetLook } from '../petLook';

// a posição de cada id é o índice no catálogo do motor 3D (pomi.js)
const ORDER: { [C in LookCategory]: PetLook[C][] } = {
    head: ['none', 'bow', 'straw', 'flower', 'crown', 'beanie', 'headphones', 'cowboy', 'bunny', 'beret', 'star'],
    face: ['none', 'glasses', 'mustache', 'sunglasses', 'mask', 'kitty', 'monocle', 'patch', 'square'],
    palette: ['classic', 'peach', 'lavender', 'autumn', 'pomodoro', 'mint', 'blueberry', 'berry', 'cream'],
    expression: ['default', 'wink', 'sleepy', 'determined', 'sad', 'happy', 'surprise', 'shy', 'calm'],
    scene: ['none', 'garden', 'living', 'bedroom', 'beach', 'winter', 'night', 'woods', 'candy', 'rain', 'cosmos'],
};
const index = <C extends LookCategory>(category: C, look: PetLook) => Math.max(0, ORDER[category].indexOf(look[category]));

// o cenário fica por conta do app (worldUrl), por isso scene é sempre 0 no motor
export const toAppearance = (stage: number, look: PetLook = DEFAULT_LOOK) => ({
    stage,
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
    night: 40, woods: 32, candy: 31, rain: 38, cosmos: 32,
};

export const worldPosition = (scene: PetLook['scene']) => `center ${horizon[scene]}%`;

export const worldUrl = (scene: PetLook['scene'], shape: 'tall' | 'wide' = 'wide') => {
    const id = ORDER.scene.indexOf(scene);
    if (id >= 7) shape = "wide";
    return id > 0 ? `${import.meta.env.BASE_URL}worlds/${id}-${shape}.webp` : null;
};

export const worldStyle = (scene: PetLook['scene'], shape: 'tall' | 'wide' = 'wide') => {
    const url = worldUrl(scene, shape);
    return url ? { background: `url("${url}") ${worldPosition(scene)} / cover no-repeat` } : undefined;
};
