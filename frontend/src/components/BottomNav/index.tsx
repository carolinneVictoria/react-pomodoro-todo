import styles from "./bottomnav.module.css";
import { ITEMS, SHORT_LABEL, type View } from "../MobileMenu/items";

type Props = { view: View; onSelect: (view: View) => void };

export const BottomNav = ({ view, onSelect }: Props) => (
    <nav className={styles.nav} aria-label="Atalhos">
        {ITEMS.filter((item) => item.key in SHORT_LABEL).map((item) => (
            <button
                key={item.key}
                type="button"
                aria-current={view === item.key ? "page" : undefined}
                onClick={() => onSelect(item.key)}
            >
                <span aria-hidden>{item.icon}</span>
                <small>{SHORT_LABEL[item.key]}</small>
            </button>
        ))}
    </nav>
);
