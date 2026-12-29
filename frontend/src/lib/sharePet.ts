import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import type { PetLook } from "./petLook";
import { toAppearance, worldUrl } from "../components/Pomi/appearance";

// stories 9:16
const WIDTH = 1080;
const HEIGHT = 1920;
const INK = "#6b2a45";
const FILE_NAME = "pomyo.png";

async function loadImage(src: string) {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
}

// retrato 3D desenhado fora da tela, em alta resolução
async function renderPet(stage: number, look: PetLook) {
    const { createPet } = await import("../components/Pomi/pomi.js");
    const host = document.createElement("div");
    const pet = createPet(host, { still: true, size: 900, appearance: toAppearance(stage, look) });
    return { canvas: host.querySelector("canvas")!, destroy: pet.destroy };
}

type Card = { look: PetLook; stageIndex: number; name: string; stage: string; total: number };

export async function createPetCard({ look, stageIndex, name, stage, total }: Card): Promise<Blob> {
    const display = (size: number) => `700 ${size}px "Fredoka Variable", sans-serif`;
    const body = (size: number) => `700 ${size}px "Nunito Variable", sans-serif`;
    const url = worldUrl(look.scene, "tall");
    const [pet, scene] = await Promise.all([
        renderPet(stageIndex, look),
        url ? loadImage(url) : null,
        document.fonts.load(display(100)),
        document.fonts.load(body(48)),
    ]);

    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext("2d")!;

    const background = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    background.addColorStop(0, "#fff6f0");
    background.addColorStop(1, "#fbd5df");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (scene) {
        // cobre o 9:16 sem distorcer
        const k = Math.max(WIDTH / scene.width, HEIGHT / scene.height);
        ctx.drawImage(scene, (WIDTH - scene.width * k) / 2, (HEIGHT - scene.height * k) / 2, scene.width * k, scene.height * k);
    }

    const petHeight = (900 * pet.canvas.height) / pet.canvas.width;
    ctx.drawImage(pet.canvas, (WIDTH - 900) / 2, 450, 900, petHeight);
    pet.destroy();

    if (scene) {
        // faixa clara para o texto continuar legível sobre qualquer cenário
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        ctx.roundRect(60, 1320, WIDTH - 120, 480, 48);
        ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = INK;
    ctx.font = display(110);
    ctx.fillText(name, WIDTH / 2, 1440, WIDTH - 120);
    ctx.font = body(48);
    ctx.fillText(`${stage} · ${total} ${total === 1 ? "pomodoro" : "pomodoros"}`, WIDTH / 2, 1530, WIDTH - 120);
    ctx.font = display(56);
    ctx.fillText("Pomyo 🍅", WIDTH / 2, 1760);

    return new Promise((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Falha ao gerar a imagem"))), "image/png")
    );
}

const toBase64 = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });

export async function sharePetCard(blob: Blob, title: string) {
    if (Capacitor.isNativePlatform()) {
        const { uri } = await Filesystem.writeFile({
            path: FILE_NAME,
            data: await toBase64(blob),
            directory: Directory.Cache,
        });
        await Share.share({ title, url: uri });
        return;
    }

    const file = new File([blob], FILE_NAME, { type: blob.type });
    if (navigator.canShare?.({ files: [file] })) {
        try {
            await navigator.share({ files: [file], title });
            return;
        } catch (error) {
            if ((error as Error).name === "AbortError") return; // usuário fechou o menu
        }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = FILE_NAME;
    a.click();
    URL.revokeObjectURL(url);
}
