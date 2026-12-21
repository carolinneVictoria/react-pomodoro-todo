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
