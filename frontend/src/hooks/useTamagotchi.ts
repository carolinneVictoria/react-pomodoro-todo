import { useEffect, useState } from "react";
import { sessionRepository, type FocusSession } from "../data";
import { petDisplayName } from "../lib/pet";
import { affection, NEEDS, RETURN_POMODOROS, petMood, meter, narration, ranAwayAt, returnProgress } from "../lib/tamagotchi";
import { useSettings } from "./useSettings";
import { useSync } from "./useSync";
import { useTimer } from "./useTimer";

const REFRESH_MS = 60_000;

export function formatCareWait(minutes: number) {
    return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, "0")}`;
}

export function useTamagotchi() {
    const { tamagotchi: care, petName, update } = useSettings();
    const { totalPomodoros } = useTimer();
    const { fresh, lastSyncAt } = useSync();
    // null até carregar: sem o histórico não dá para saber se fugiu
    const [data, setData] = useState<{ sessions: FocusSession[]; now: number; syncedAt: string | null } | null>(null);
    const enabled = care !== null;

    useEffect(() => {
        if (!enabled) return;
        let alive = true;
        const refresh = () => {
            void sessionRepository.list().then((sessions) => {
                if (alive) setData({ sessions, now: Date.now(), syncedAt: lastSyncAt });
            });
        };
        refresh();
        const id = setInterval(refresh, REFRESH_MS);
        document.addEventListener("visibilitychange", refresh);
        return () => {
            alive = false;
            clearInterval(id);
            document.removeEventListener("visibilitychange", refresh);
        };
    }, [enabled, totalPomodoros, lastSyncAt]);

    // o relógio da leitura pode ser anterior ao último cuidado
    const now = data ? Math.max(data.now, care ? Date.parse(care.pattedAt ?? care.since) : 0, care ? Date.parse(care.fedAt) : 0, care ? Date.parse(care.playedAt) : 0) : 0;
    const awayAt = care && data ? care.awayAt ?? ranAwayAt(care, data.sessions, now) : null;
    const back = awayAt && data ? Math.min(RETURN_POMODOROS, returnProgress(awayAt, data.sessions)) : 0;
    const mood: ReturnType<typeof petMood> = care && data ? petMood(care, data.sessions, now) : "happy";

    const petState = mood === "happy" ? "idle" : mood;
    return {
        enabled,
        // só grave fuga ou retorno com as sessões já mescladas com a nuvem
        reliable: fresh && data?.syncedAt === lastSyncAt,
        care,
        awayAt,
        returned: back >= RETURN_POMODOROS,
        away: awayAt !== null,
        awayMessage: `${petDisplayName(petName)} fugiu. Complete ${RETURN_POMODOROS} pomodoros para ele voltar (${back}/${RETURN_POMODOROS}).`,
        lonely: !!care && !!data && affection(care, now) === 0,
        sad: mood === "sad",
        mood: petState as typeof petState,
        speech: care && data && !awayAt ? narration(care, data.sessions, petDisplayName(petName), now) : null,
        needs: care && data
            ? NEEDS.map((need) => ({
                ...need,
                value: need.key === "pattedAt" ? affection(care, now) : meter(care[need.key], now),
                minutesLeft: Math.max(0, Math.ceil((Date.parse(care[need.key] ?? care.since) + need.cooldown - now) / 60_000)),
                ready: now - Date.parse(care[need.key] ?? care.since) >= need.cooldown,
                act: () => {
                    const at = new Date().toISOString();
                    update({ tamagotchi: { ...care, [need.key]: at } });
                    setData({ ...data, now: Date.parse(at) });
                },
            }))
            : [],
    };
}
