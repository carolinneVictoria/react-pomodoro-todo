import { useEffect, useRef } from "react";
import { App as CapApp } from "@capacitor/app";
import { isNative } from "../lib/native";

type Options = {
    onboarded: boolean;
    atHome: boolean;
    goHome: () => void;
};

// Botão voltar do Android: fecha diálogo → volta ao cronômetro → minimiza o app
export function useBackButton(options: Options) {
    const latest = useRef(options);
    useEffect(() => { latest.current = options; });

    useEffect(() => {
        if (!isNative) return;
        const handle = CapApp.addListener("backButton", () => {
            const { onboarded, atHome, goHome } = latest.current;
            const dialog = Array.from(document.querySelectorAll<HTMLDialogElement>("dialog[open]")).pop();
            if (onboarded && dialog) dialog.close();
            else if (onboarded && !atHome) goHome();
            else void CapApp.minimizeApp();
        });
        return () => void handle.then((h) => h.remove());
    }, []);
}
