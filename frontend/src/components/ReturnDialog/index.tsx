import { useEffect, useState } from "react";
import Dialog from "../Dialog";
import { useSettings } from "../../hooks/useSettings";
import { usePetActions } from "../../hooks/usePetActions";
import { newCare } from "../../lib/tamagotchi";

// Único ponto que grava a fuga e o retorno; o resto da UI só lê
export const ReturnDialog = () => {
    const { update } = useSettings();
    const { care, awayAt, returned, reliable } = usePetActions().care;
    const [open, setOpen] = useState(false);

    // ajuste durante a renderização: o efeito abaixo limpa o estado logo em seguida
    if (reliable && returned && !open) setOpen(true);

    useEffect(() => {
        if (!reliable || !care || !awayAt) return;
        if (returned) {
            update({ tamagotchi: newCare() });
        } else if (!care.awayAt) {
            update({ tamagotchi: { ...care, awayAt } });
        }
    }, [care, awayAt, returned, reliable, update]);

    return (
        <Dialog isOpen={open} onClose={() => setOpen(false)}>
            <h2 style={{ textAlign: "center" }}>E volta o cão arrependido...</h2>
        </Dialog>
    );
};
