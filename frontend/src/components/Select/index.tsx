import { PomyoIcon } from "../Icons/PomyoIcon";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./select.module.css";

export type SelectOption<T extends string> = { value: T; label: string; locked?: boolean };

type Props<T extends string> = {
    label: string;
    value: T;
    options: SelectOption<T>[];
    onChange: (value: T) => void;
    name?: string; // envia o valor em formulários
    hideLabel?: boolean; // rótulo só para leitor de tela
};

// Lista de seleção no estilo do app (a nativa não aceita estilo na lista aberta, sobretudo no celular).
export function Select<T extends string>({ label, value, options, onChange, name, hideLabel }: Props<T>) {
    const id = useId();
    const root = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [openUp, setOpenUp] = useState(false);
    const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
    const [activeIndex, setActiveIndex] = useState(selectedIndex);

    useEffect(() => {
        if (!open) return;
        const close = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener("pointerdown", close);
        return () => document.removeEventListener("pointerdown", close);
    }, [open]);

    const show = () => {
        setActiveIndex(selectedIndex);
        // na metade de baixo da tela a lista sobe, para não ficar atrás das barras do app e do aparelho
        const box = root.current?.getBoundingClientRect();
        setOpenUp(!!box && box.top + box.height / 2 > window.innerHeight / 2);
        setOpen(true);
    };

    const choose = (index: number) => {
        onChange(options[index].value);
        setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && open) {
            e.preventDefault(); // não fecha o modal em volta
            e.stopPropagation();
            setOpen(false);
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) return show();
            const step = e.key === "ArrowDown" ? 1 : -1;
            setActiveIndex((i) => (i + step + options.length) % options.length);
        } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (open) choose(activeIndex);
            else show();
        } else if (e.key === "Tab") {
            setOpen(false);
        }
    };

    return (
        <div className={`${styles.field} ${hideLabel ? styles.bare : ""}`} ref={root}>
            <span id={`${id}-label`} className={hideLabel ? styles.srOnly : undefined}>{label}</span>
            {name && <input type="hidden" name={name} value={value} />}
            <button
                type="button"
                role="combobox"
                className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={`${id}-list`}
                aria-labelledby={`${id}-label`}
                aria-activedescendant={open ? `${id}-opt-${activeIndex}` : undefined}
                onClick={() => (open ? setOpen(false) : show())}
                onKeyDown={onKeyDown}
            >
                <span>{options[selectedIndex].label}{options[selectedIndex].locked && <PomyoIcon name="lock" />}</span>
                <span className={styles.chevron} aria-hidden><PomyoIcon name="down" /></span>
            </button>
            {open && (
                <ul id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className={`${styles.list} ${openUp ? styles.listUp : ""}`}>
                    {options.map((o, i) => (
                        <li
                            key={o.value}
                            id={`${id}-opt-${i}`}
                            role="option"
                            aria-selected={o.value === value}
                            className={[
                                styles.option,
                                i === activeIndex ? styles.active : "",
                                o.value === value ? styles.selected : "",
                                o.locked ? styles.locked : "",
                            ].join(" ")}
                            onPointerEnter={() => setActiveIndex(i)}
                            onClick={() => choose(i)}
                        >
                            <span>{o.label}{o.locked && <PomyoIcon name="lock" />}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
