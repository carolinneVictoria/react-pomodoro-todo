import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { TimerContext } from "../../contexts/TimerContext";
import { useSettings } from "../../hooks/useSettings";
import { POMODORO_MODES, formatTime, type PomodoroMode } from "../Timer/Timer";
import { sessionRepository } from "../../data";
import { loadTimerState, saveTimerState } from "../../lib/timerState";
import { stageIndex } from "../../lib/pet";
import { usePro } from "../../hooks/usePro";
import { useTodo } from "../../hooks/useTodo";
import { cancelInvite, cancelTimerEnd, hapticDone, hapticTap, onNotificationAction, scheduleTimerEnd } from "../../lib/native";
import { explainNotificationsIfNeeded, initNotificationPermission, useNotificationPermission } from "../../lib/notificationPermission";
import { INVITE_DELAY_MS, endMessage, inviteMessage } from "../../lib/notifications";
import playSound from "../../sounds/play.wav";
import pauseSound from "../../sounds/pause.mp3";

const TICK_MS = 250;

// O estado guarda o instante final (endsAt) em vez de decrementar segundos:
// se a aba/tela ficar suspensa, o tempo restante é recalculado pelo relógio.
const TimerProvider = ({ children }: { children: ReactNode }) => {
    const { durations, cyclesUntilLong, autoStart, sound, vibration, petName, reminders, alarm } = useSettings();

    const [saved] = useState(loadTimerState);
    const { isPro } = usePro();
    const { todos } = useTodo();
    const { status: notifStatus } = useNotificationPermission();
    useEffect(() => { initNotificationPermission(); }, []);
    const [activeId, setActiveTodoId] = useState<string | null>(saved?.todoId ?? null);
    const [pomodorosByTodo, setPomodorosByTodo] = useState<Record<string, number>>({});
    // a tarefa em foco só vale para Pro e enquanto estiver pendente
    const activeTodoId = isPro && todos.some((t) => t.id === activeId && !t.completed) ? activeId : null;
    const [totalPomodoros, setTotalPomodoros] = useState(0);
    const [completedFocuses, setCompletedFocuses] = useState(0);
    const [evolvedTo, setEvolvedTo] = useState<number | null>(null);
    // o fim de fase só é processado depois de carregar o histórico, para a contagem não se perder
    const [countsReady, setCountsReady] = useState(false);
    const totalRef = useRef(0);
    const activeRef = useRef<string | null>(null);
    useEffect(() => { activeRef.current = activeTodoId; }, [activeTodoId]);

    useEffect(() => {
        let alive = true;
        sessionRepository.list().then((list) => {
            if (!alive) return;
            const counts: Record<string, number> = {};
            const total = list.filter((s) => s.mode === "pomodoro").length;
            totalRef.current = total;
            setTotalPomodoros(total);
            for (const s of list) if (s.todoId && s.mode === "pomodoro") counts[s.todoId] = (counts[s.todoId] ?? 0) + 1;
            setPomodorosByTodo(counts);
            setCountsReady(true);
        });
        return () => { alive = false; };
    }, []);

    const modes = useMemo(() => ({
        pomodoro: { ...POMODORO_MODES.pomodoro, minutes: durations.pomodoro },
        short: { ...POMODORO_MODES.short, minutes: durations.short },
        long: { ...POMODORO_MODES.long, minutes: durations.long },
    }), [durations.pomodoro, durations.short, durations.long]);

    const [mode, setMode] = useState<PomodoroMode>(saved?.mode ?? "pomodoro");
    const [cycle, setCycle] = useState(saved && saved.cycle < cyclesUntilLong ? saved.cycle : 0);
    const totalSeconds = modes[mode].minutes * 60;

    // se o app foi fechado com o timer rodando, retoma; se o tempo já passou, o tick abaixo
    // registra o foco concluído e avança a fase assim que o histórico carregar
    const [endsAt, setEndsAt] = useState<number | null>(saved?.endsAt ?? null);
    const [remainingMs, setRemainingMs] = useState(
        saved && saved.remainingMs > 0 ? Math.min(saved.remainingMs, totalSeconds * 1000) : totalSeconds * 1000
    );

    useEffect(() => {
        saveTimerState({ mode, cycle, endsAt, remainingMs, todoId: activeId });
    }, [mode, cycle, endsAt, remainingMs, activeId]);
    const [now, setNow] = useState(() => Date.now());

    // duração do modo atual mudou nas configurações: reinicia
    // (trocar de modo não conta: quem troca já define o tempo restante)
    const [prev, setPrev] = useState({ mode, totalSeconds });
    if (prev.mode !== mode) {
        setPrev({ mode, totalSeconds });
    } else if (prev.totalSeconds !== totalSeconds) {
        setPrev({ mode, totalSeconds });
        void cancelTimerEnd();
        setEndsAt(null);
        setRemainingMs(totalSeconds * 1000);
    }

    const playAudio = useRef<HTMLAudioElement | null>(null);
    const pauseAudio = useRef<HTMLAudioElement | null>(null);
    useEffect(() => {
        playAudio.current = new Audio(playSound);
        pauseAudio.current = new Audio(pauseSound);
        playAudio.current.volume = 0.3;
        pauseAudio.current.volume = 0.3;
    }, []);

    const play = useCallback((audio: HTMLAudioElement | null, times = 1) => {
        if (!audio || !sound) return;
        const start = () => {
            audio.currentTime = 0;
            void audio.play().catch(() => { /* autoplay bloqueado */ });
        };
        let left = times - 1;
        // substitui o handler anterior: um novo toque interrompe a repetição
        audio.onended = () => { if (left-- > 0) start(); };
        start();
    }, [sound]);

    const tapHaptic = useCallback(() => { if (vibration) hapticTap(); }, [vibration]);
    const doneHaptic = useCallback(() => { if (vibration) hapticDone(); }, [vibration]);

    const isRunning = endsAt !== null;

    // tick + retomada ao voltar para o app
    useEffect(() => {
        if (endsAt === null || !countsReady) return;

        const tick = () => {
            const current = Date.now();
            setNow(current);
            if (current < endsAt) return;

            // fim da fase: registra o foco e avança o ciclo (4 pomodoros → descanso longo)
            let nextMode: PomodoroMode = "pomodoro";
            let nextCycle = cycle;
            if (mode === "pomodoro") {
                nextCycle = cycle + 1;
                nextMode = nextCycle >= cyclesUntilLong ? "long" : "short";
                const before = totalRef.current;
                totalRef.current = before + 1;
                setTotalPomodoros(before + 1);
                setCompletedFocuses(n => n + 1);
                if (stageIndex(before + 1) > stageIndex(before)) setEvolvedTo(stageIndex(before + 1));
                const todoId = activeRef.current ?? undefined;
                void sessionRepository.add({
                    id: crypto.randomUUID(),
                    mode,
                    startedAt: new Date(endsAt - totalSeconds * 1000).toISOString(),
                    durationS: totalSeconds,
                    ...(todoId && { todoId }),
                });
                if (todoId) setPomodorosByTodo((c) => ({ ...c, [todoId]: (c[todoId] ?? 0) + 1 }));
            } else if (mode === "long") {
                nextCycle = 0;
            }

            const nextMs = modes[nextMode].minutes * 60 * 1000;
            setCycle(nextCycle);
            setMode(nextMode);
            if (autoStart) {
                const nextEnd = endsAt + nextMs;
                setEndsAt(nextEnd);
                if (nextEnd > current) {
                    void scheduleTimerEnd({
                        endsAt: nextEnd,
                        endingMode: nextMode,
                        end: endMessage(nextMode, petName),
                        invite: reminders ? { at: nextEnd + INVITE_DELAY_MS, ...inviteMessage(nextMode, petName) } : undefined,
                        stage: stageIndex(totalRef.current),
                        alarm,
                    });
                }
            } else {
                setEndsAt(null);
                setRemainingMs(nextMs);
            }
            play(playAudio.current, 3);
            doneHaptic();
        };

        tick();
        const id = setInterval(tick, TICK_MS);
        document.addEventListener("visibilitychange", tick);
        return () => {
            clearInterval(id);
            document.removeEventListener("visibilitychange", tick);
        };
    }, [endsAt, countsReady, mode, cycle, cyclesUntilLong, autoStart, modes, totalSeconds, play, doneHaptic, petName, reminders, alarm]);

    const secondsLeft = isRunning
        ? Math.max(0, Math.ceil((endsAt - now) / 1000))
        : Math.ceil(remainingMs / 1000);

    const changeMode = useCallback((newMode: PomodoroMode) => {
        void cancelTimerEnd();
        setEndsAt(null);
        setMode(newMode);
        setRemainingMs(modes[newMode].minutes * 60 * 1000);
    }, [modes]);

    const toggle = useCallback(() => {
        if (endsAt !== null) {
            setRemainingMs(Math.max(0, endsAt - Date.now()));
            setEndsAt(null);
            play(pauseAudio.current);
            tapHaptic();
            void cancelTimerEnd();
        } else if (remainingMs > 0) {
            const current = Date.now();
            setNow(current);
            setEndsAt(current + remainingMs);
            play(playAudio.current);
            tapHaptic();
            explainNotificationsIfNeeded();
            const end = current + remainingMs;
            void scheduleTimerEnd({
                endsAt: end,
                endingMode: mode,
                end: endMessage(mode, petName),
                invite: reminders ? { at: end + INVITE_DELAY_MS, ...inviteMessage(mode, petName) } : undefined,
                stage: stageIndex(totalRef.current),
                alarm,
            });
        }
    }, [endsAt, remainingMs, mode, play, tapHaptic, petName, reminders, alarm]);

    // permissão concedida ou alarme alterado com o cronômetro rodando: reagenda o aviso desta fase
    const prevNotif = useRef(notifStatus);
    const prevAlarm = useRef(alarm);
    useEffect(() => {
        const was = prevNotif.current;
        const alarmChanged = prevAlarm.current !== alarm;
        prevAlarm.current = alarm;
        prevNotif.current = notifStatus;
        if ((was === "granted" && !alarmChanged) || notifStatus !== "granted" || endsAt === null || endsAt <= Date.now()) return;
        void scheduleTimerEnd({
            endsAt,
            endingMode: mode,
            end: endMessage(mode, petName),
            invite: reminders ? { at: endsAt + INVITE_DELAY_MS, ...inviteMessage(mode, petName) } : undefined,
            stage: stageIndex(totalRef.current),
            alarm,
        });
    }, [notifStatus, endsAt, mode, petName, reminders, alarm]);

    // botões da notificação ("Iniciar descanso", "Pular descanso", "Iniciar pomodoro")
    const pendingAction = useRef<"start" | "skip_break" | null>(null);
    const [actionTick, setActionTick] = useState(0); // acorda o efeito abaixo quando chega uma ação
    useEffect(() => onNotificationAction((id) => {
        if (id === "skip_break") pendingAction.current = "skip_break";
        else if (id === "start_break" || id === "start_focus") pendingAction.current = "start";
        else return;
        setActionTick((t) => t + 1);
    }), []);

    useEffect(() => {
        const action = pendingAction.current;
        if (!action || !countsReady) return;
        if (endsAt !== null) {
            // ainda processando uma fase que terminou com o app fechado: espera; já rodando de verdade: descarta
            if (endsAt > Date.now()) pendingAction.current = null;
            return;
        }
        if (action === "skip_break" && mode !== "pomodoro") {
            changeMode("pomodoro");
            return;
        }
        pendingAction.current = null;
        toggle();
    }, [actionTick, countsReady, endsAt, mode, changeMode, toggle]);

    // voltou ao app sem iniciar nada: o convite já cumpriu seu papel
    useEffect(() => {
        const onVisible = () => {
            if (document.visibilityState === "visible" && endsAt === null) void cancelInvite();
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => document.removeEventListener("visibilitychange", onVisible);
    }, [endsAt]);

    const reset = useCallback(() => {
        void cancelTimerEnd();
        setEndsAt(null);
        setRemainingMs(totalSeconds * 1000);
    }, [totalSeconds]);

    const value = {
        mode,
        modes,
        isRunning,
        secondsLeft,
        totalSeconds,
        formattedTime: formatTime(secondsLeft),
        progress: totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0,
        changeMode,
        toggle,
        reset,
        cycle,
        cyclesUntilLong,
        totalPomodoros,
        completedFocuses,
        evolvedTo,
        dismissEvolution: () => setEvolvedTo(null),
        activeTodoId,
        setActiveTodoId,
        pomodorosByTodo,
    };

    return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
};

export default TimerProvider;
