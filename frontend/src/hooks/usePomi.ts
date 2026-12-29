import { useLayoutEffect, useRef } from "react";
import type { PomiState } from "../lib/pomi/pomi.js";
import { toAppearance } from "../lib/pomi/appearance";
import type { PetLook } from "../lib/petLook";
import { usePetActions } from "./usePetActions";

type Options = { state: PomiState; stage: number; look: PetLook; label: string };

export function usePomi({ state, stage, look, label }: Options) {
    const wrapper = useRef<HTMLDivElement>(null);
    const { host, engine, setVisible } = usePetActions();
    const appearance = JSON.stringify(toAppearance(stage, look));
    const previous = useRef<string | null>(null);

    useLayoutEffect(() => {
        const target = wrapper.current;
        if (!target || !engine) return;
        target.append(host);
        const observer = new IntersectionObserver(([entry]) => {
            if (host.parentNode !== target) return;
            host.hidden = !entry.isIntersecting;
            setVisible(entry.isIntersecting);
        });
        observer.observe(target);
        return () => {
            observer.disconnect();
            host.hidden = true;
            host.remove();
            setVisible(false);
        };
    }, [engine, host, setVisible]);

    useLayoutEffect(() => {
        if (!engine) return;
        engine.customize(JSON.parse(appearance), { feedback: previous.current !== null });
        previous.current = appearance;
    }, [engine, appearance]);
    useLayoutEffect(() => { engine?.setState(state); }, [engine, state]);
    useLayoutEffect(() => {
        host.querySelector("button")?.setAttribute("aria-label", label);
    }, [host, engine, label]);

    return wrapper;
}
