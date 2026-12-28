import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { SCENE_VIEWBOX } from "./petLook";

// stories 9:16
const WIDTH = 1080;
const HEIGHT = 1920;
const INK = "#6b2a45";
const PET_VIEWBOX = { x: 20, y: 0, w: 240, h: 250 }; // folga para chapéus
const FILE_NAME = "tomatinho.png";

// O SVG isolado perde o CSS da página: grava no clone as cores já resolvidas
async function svgToImage(svg: SVGSVGElement, width: number, viewBox = PET_VIEWBOX) {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const originals = svg.querySelectorAll("*");
    clone.querySelectorAll<SVGElement>("*").forEach((el, i) => {
        const css = getComputedStyle(originals[i]);
        el.style.fill = css.fill;
        el.style.stroke = css.stroke;
        if (el.tagName === "stop") el.style.stopColor = css.stopColor;
    });
    clone.querySelector("[data-scene]")?.remove(); // o cenário é desenhado à parte, em tela cheia
    const { x, y, w, h } = viewBox;
    const height = (width * h) / w;
    clone.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
    clone.setAttribute("width", String(width));
    clone.setAttribute("height", String(height));

    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    await img.decode();
    return { img, width, height };
}

type Card = { svg: SVGSVGElement; scene: SVGSVGElement | null; name: string; stage: string; total: number };

export async function createPetCard({ svg, scene, name, stage, total }: Card): Promise<Blob> {
    const display = (size: number) => `700 ${size}px "Fredoka Variable", sans-serif`;
    const body = (size: number) => `700 ${size}px "Nunito Variable", sans-serif`;
    const [pet] = await Promise.all([
        svgToImage(svg, 900),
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

    if (scene) ctx.drawImage((await svgToImage(scene, WIDTH, SCENE_VIEWBOX)).img, 0, 0, WIDTH, HEIGHT);

    ctx.drawImage(pet.img, (WIDTH - pet.width) / 2, 330, pet.width, pet.height);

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
    ctx.fillText("Tomatinho 🍅", WIDTH / 2, 1760);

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
