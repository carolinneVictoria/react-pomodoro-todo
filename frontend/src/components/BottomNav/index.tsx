import { PomyoIcon } from "../Icons/PomyoIcon";
import styles from "./bottomnav.module.css";
import { NAV_ITEMS, type View } from "../TopBar/items";

type Props = { view: View; onSelect: (view: View) => void };

export const BottomNav = ({ view, onSelect }: Props) => (
    <nav className={styles.nav} aria-label="Atalhos">
        {NAV_ITEMS.map((item) => (
            <button
                key={item.key}
                type="button"
                aria-current={view === item.key ? "page" : undefined}
                onClick={() => onSelect(item.key)}
            >
                <span aria-hidden><PomyoIcon name={item.key} /></span>
                <small>{item.label}</small>
            </button>
        ))}
    </nav>
);
