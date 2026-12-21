import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { todoRepository, settingsRepository, sessionRepository } from "../data";

// Portabilidade (LGPD art. 18, V): exporta tudo que o app guarda sobre o usuário.
export async function exportUserData() {
    const [todos, settings, sessions] = await Promise.all([
        todoRepository.list(),
        settingsRepository.load(),
        sessionRepository.list(),
    ]);
    const content = JSON.stringify(
        {
            exportedAt: new Date().toISOString(),
            settings,
            todos: todos.filter((t) => !t.deletedAt),
            focusSessions: sessions,
        },
        null,
        2
    );
    const fileName = `pomodoro-dados-${new Date().toISOString().slice(0, 10)}.json`;

    if (Capacitor.isNativePlatform()) {
        const { uri } = await Filesystem.writeFile({
            path: fileName,
            data: content,
            directory: Directory.Cache,
            encoding: Encoding.UTF8,
        });
        await Share.share({ title: "Meus dados", url: uri });
        return;
    }

    const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
}

// CSV das sessões de foco (Pro). Separador ";" e BOM para abrir direto no Excel pt-BR.
export async function exportSessionsCsv() {
    const sessions = await sessionRepository.list();
    const rows = sessions
        .slice()
        .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
        .map((s) => {
            const d = new Date(s.startedAt);
            return [d.toLocaleDateString("pt-BR"), d.toLocaleTimeString("pt-BR"), s.mode, Math.round(s.durationS / 60)].join(";");
        });
    const content = "\uFEFF" + ["data;hora;modo;minutos", ...rows].join("\n");
    const fileName = `tomatinho-foco-${new Date().toISOString().slice(0, 10)}.csv`;

    if (Capacitor.isNativePlatform()) {
        const { uri } = await Filesystem.writeFile({
            path: fileName,
            data: content,
            directory: Directory.Cache,
            encoding: Encoding.UTF8,
        });
        await Share.share({ title: "Meu histórico de foco", url: uri });
        return;
    }

    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
}
