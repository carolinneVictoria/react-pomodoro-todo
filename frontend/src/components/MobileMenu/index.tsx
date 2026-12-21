import styles from "./mobilemenu.module.css";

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
};

export const MobileMenu = ({ open, view, onOpen, onClose, onSelect, userName }: Props) => (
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
            className={`${styles.drawer} ${open ? styles.drawerOpen : ""}`}
            aria-label="Menu principal"
            aria-hidden={!open}
            inert={!open}
        >
            <div className={styles.drawerHeader}>
                <span>🍅 Menu</span>
                <button type="button" onClick={onClose} aria-label="Fechar menu">✕</button>
            </div>
            <ul>
                {ITEMS.map((item) => (
                    <li key={item.key}>
                        <button
                            type="button"
                            className={view === item.key ? styles.current : ""}
                            onClick={() => onSelect(item.key)}
                        >
                            <span aria-hidden>{item.icon}</span>
                            {item.label}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    </div>
);
