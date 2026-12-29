import { useEffect, useState } from "react";
import { sessionRepository } from "../data";
import { syncReminders } from "../lib/native";
import { useNotificationPermission } from "../lib/notificationPermission";
import { planReminders } from "../lib/reminders";
import { usePro } from "./usePro";
import { useSettings } from "./useSettings";
import { useTimer } from "./useTimer";
import { useTodo } from "./useTodo";

// Reagenda os lembretes quando muda algo que os afeta e quando o app volta ao primeiro plano
export function useReminders() {
    const { onboarded, dailyReminderTime, taskReminders, streakAlerts, dailyGoalMinutes, petName } = useSettings();
    const { todos } = useTodo();
    const { totalPomodoros } = useTimer();
    const { isPro } = usePro();
    const { status } = useNotificationPermission();
    const [wake, setWake] = useState(0);

    useEffect(() => {
        const onVisible = () => {
            if (document.visibilityState === "visible") setWake((n) => n + 1);
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => document.removeEventListener("visibilitychange", onVisible);
    }, []);

    useEffect(() => {
        if (!onboarded || status !== "granted") return;
        let alive = true;
        sessionRepository.list().then((sessions) => {
            if (!alive) return;
            void syncReminders(planReminders({
                dailyReminderTime,
                // data e meta diária são Pro
                taskReminders: isPro && taskReminders,
                dailyGoalMinutes: isPro ? dailyGoalMinutes : 0,
                streakAlerts, petName, todos, sessions,
            }));
        });
        return () => { alive = false; };
    }, [onboarded, status, dailyReminderTime, taskReminders, streakAlerts, dailyGoalMinutes, petName, todos, totalPomodoros, isPro, wake]);
}
