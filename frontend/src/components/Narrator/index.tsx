import { useEffect, useState } from "react";

const FIRST_MS = 2000;
const VISIBLE_MS = 6000;
const MIN_GAP_MS = 30_000;
const EXTRA_GAP_MS = 30_000;

// balão do narrador: aparece de vez em quando e some sozinho
export const Narrator = ({ text, className }: { text: string; className: string }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let id: ReturnType<typeof setTimeout>;
        const show = () => {
            setVisible(true);
            id = setTimeout(hide, VISIBLE_MS);
        };
        const hide = () => {
            setVisible(false);
            id = setTimeout(show, MIN_GAP_MS + Math.random() * EXTRA_GAP_MS);
        };
        id = setTimeout(show, FIRST_MS);
        return () => clearTimeout(id);
    }, []);

    return visible ? <p className={className} role="status">{text}</p> : null;
};
