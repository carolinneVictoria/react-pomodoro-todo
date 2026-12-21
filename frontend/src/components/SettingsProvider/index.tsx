import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { SettingsContext } from "../../contexts/SettingsContext";
import { settingsRepository, type Settings } from "../../data";

const SettingsProvider = ({ children }: { children: ReactNode }) => {
    const [settings, setSettings] = useState<Settings | null>(null);

    useEffect(() => {
        let active = true;
        settingsRepository.load().then((loaded) => {
            if (active) setSettings(loaded);
        });
        return () => {
            active = false;
        };
    }, []);

    const update = useCallback((patch: Partial<Settings>) => {
        setSettings((prev) => {
            if (!prev) return prev;
            const next = { ...prev, ...patch, updatedAt: new Date().toISOString() };
            void settingsRepository.save(next);
            return next;
        });
    }, []);

    const replace = useCallback((next: Settings) => {
        setSettings(next);
        void settingsRepository.save(next);
    }, []);

    const value = useMemo(
        () => (settings ? { ...settings, update, replace } : null),
        [settings, update, replace]
    );

    // espera o carregamento assíncrono para não exibir valores padrão por engano
    if (!value) return null;

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export default SettingsProvider;
