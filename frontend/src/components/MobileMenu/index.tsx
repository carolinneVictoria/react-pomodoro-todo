import { useSyncExternalStore } from "react";
import styles from "./mobilemenu.module.css";

const DESKTOP = "(min-width: 769px)";
const subscribeDesktop = (cb: () => void) => {
    const mq = window.matchMedia(DESKTOP);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
};
const isDesktopNow = () => window.matchMedia(DESKTOP).matches;

export type View = "timer" | "todo" | "stats" | "pet" | "time" | "prefs" | "account" | "privacy" | "pro";

const ITEMS: { key: View; icon: string; label: string }[] = [
    { key: "timer", icon: "⏱️", label: "Cronômetro" },
    { key: "todo", icon: "📝", label: "Lista To-Do" },
    { key: "pet", icon: "🌱", label: "Meu Tomatinho" },
    { key: "stats", icon: "📊", label: "Estatísticas" },
    { key: "pro", icon: "⭐", label: "Tomatinho Pro" },
    { key: "time", icon: "⚙️", label: "Configurações de tempo" },
    { key: "prefs", icon: "🎛️", label: "Preferências" },
    { key: "account", icon: "👤", label: "Configurações de conta" },
    { key: "privacy", icon: "🔒", label: "Privacidade e dados" },
];

type Props = {
    open: boolean;
    view: View;
    onOpen: () => void;
    onClose: () => void;
    onSelect: (view: View) => void;
    userName?: string;
    // só no desktop: barra lateral recolhida (somente ícones)
    collapsed?: boolean;
    onToggleCollapsed?: () => void;
};

export const MobileMenu = ({ open, view, onOpen, onClose, onSelect, userName, collapsed = false, onToggleCollapsed }: Props) => {
    // no desktop a barra lateral está sempre visível e utilizável
    const desktop = useSyncExternalStore(subscribeDesktop, isDesktopNow, () => false);
    const hidden = !open && !desktop;
    return (
    <div className={styles.root}>
        <header className={styles.appBar}>
            <button
                type="button"
                className={styles.burger}
                onClick={onOpen}
                aria-label="Abrir menu"
                aria-expanded={open}
            >
                ☰
            </button>
            <div className={styles.barTitle}>
                <strong>{ITEMS.find((i) => i.key === view)?.label}</strong>
                {userName && <small>Olá, {userName}!</small>}
            </div>
        </header>

        <div
            className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`}
            onClick={onClose}
        />

        <nav
            className={`${styles.drawer} ${open ? styles.drawerOpen : ""} ${collapsed ? styles.drawerCollapsed : ""}`}
            aria-label="Menu principal"
            aria-hidden={hidden}
            inert={hidden}
        >
            <div className={styles.drawerHeader}>
                <span className={styles.menuTitle}>🍅 Menu</span>
                <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Fechar menu">✕</button>
                <button
                    type="button"
                    className={styles.collapseBtn}
                    onClick={onToggleCollapsed}
                    aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
                    aria-expanded={!collapsed}
                >
                    {collapsed ? "»" : "«"}
                </button>
            </div>
            <ul>
                {ITEMS.map((item) => (
                    <li key={item.key}>
                        <button
                            type="button"
                            className={view === item.key ? styles.current : ""}
                            onClick={() => onSelect(item.key)}
                            title={collapsed ? item.label : undefined}
                            aria-label={collapsed ? item.label : undefined}
                        >
                            <span aria-hidden>{item.icon}</span>
                            <span className={styles.itemLabel}>{item.label}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    </div>
    );
};
