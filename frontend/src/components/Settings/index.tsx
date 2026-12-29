import { PomyoIcon } from "../Icons/PomyoIcon";
import { useEffect, useState } from "react";
import { newCare } from "../../lib/tamagotchi";
import styles from "./settings.module.css";
import { useSettings } from "../../hooks/useSettings";
import { useAuth } from "../../hooks/useAuth";
import { useSync } from "../../hooks/useSync";
import { usePro } from "../../hooks/usePro";
import { useDiscardGuard } from "../../hooks/useDiscardGuard";
import { ConfirmDiscard } from "../ConfirmDiscard";
import type { ThemeId } from "../../data";
import { Select } from "../Select";
import { isNative } from "../../lib/native";
import { keepAwakeSupported } from "../../lib/keepAwake";
import { webNotificationsSupported } from "../../lib/webNotifications";
import { requestNotificationPermission, useNotificationPermission } from "../../lib/notificationPermission";
import { DEFAULT_PET_NAME, PET_NAME_MAX } from "../../lib/pet";
import { setThemePreview, useThemePreview } from "../../lib/themePreview";
import { POMODORO_MODES, type Durations, type PomodoroMode } from "../Timer/Timer";

const THEMES: [ThemeId, string][] = [
    ["classic", "Clássico"], ["dark", "Escuro"], ["matcha", "Matcha"], ["lavender", "Lavanda"], ["night", "Noite"], ["lovely", "Lovely"],
];

const clamp = (n: number) => Math.min(180, Math.max(1, Math.round(n) || 1));

type TimeProps = { durations: Durations; onSave: (d: Durations) => void };

export const TimeSettings = ({ durations, onSave }: TimeProps) => {
    const [draft, setDraft] = useState<Record<PomodoroMode, string>>({
        pomodoro: String(durations.pomodoro),
        short: String(durations.short),
        long: String(durations.long),
    });
    const [saved, setSaved] = useState(false);
    const { guard, dialog } = useDiscardGuard();

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const next = {
            pomodoro: clamp(Number(draft.pomodoro)),
            short: clamp(Number(draft.short)),
            long: clamp(Number(draft.long)),
        };
        const save = () => {
            onSave(next);
            setSaved(true);
        };
        // só a mudança na duração do foco reinicia o pomodoro em andamento
        if (next.pomodoro !== durations.pomodoro) guard(save);
        else save();
    };

    return (
        <>
        <form className={styles.form} onSubmit={submit}>
            <h2><PomyoIcon name="settings" /> Configurações de tempo</h2>
            <p className={styles.hint}>Duração em minutos (1 a 180).</p>
            {(Object.keys(POMODORO_MODES) as PomodoroMode[]).map((key) => (
                <label key={key}>
                    {POMODORO_MODES[key].label}
                    <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={180}
                        value={draft[key]}
                        onChange={(e) => {
                            setSaved(false);
                            setDraft({ ...draft, [key]: e.target.value });
                        }}
                    />
                </label>
            ))}
            <button type="submit">Salvar</button>
            {saved && <p className={styles.ok}>Salvo!</p>}
        </form>
        <ConfirmDiscard {...dialog} />
        </>
    );
};

type AccountProps = {
    userName: string;
    petName: string;
    onSave: (names: { userName: string; petName: string }) => void;
};

export const AccountSettings = ({ userName, petName, onSave }: AccountProps) => {
    // null = sem edição: acompanha o valor salvo (o nome do bichinho pode chegar do onboarding)
    const [nameDraft, setNameDraft] = useState<string | null>(null);
    const [petDraft, setPetDraft] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);
    const name = nameDraft ?? userName;
    const pet = petDraft ?? petName;

    return (
        <form
            className={styles.form}
            onSubmit={(e) => {
                e.preventDefault();
                onSave({ userName: name.trim(), petName: pet.trim() });
                setNameDraft(null);
                setPetDraft(null);
                setSaved(true);
            }}
        >
            <h2><PomyoIcon name="user" /> Configurações de conta</h2>
            <p className={styles.hint}>Os dados ficam salvos apenas neste dispositivo.</p>
            <label>
                Nome de exibição
                <input
                    type="text"
                    maxLength={40}
                    value={name}
                    onChange={(e) => {
                        setSaved(false);
                        setNameDraft(e.target.value);
                    }}
                />
            </label>
            <label>
                Nome do seu Pomyo
                <input
                    type="text"
                    maxLength={PET_NAME_MAX}
                    placeholder={DEFAULT_PET_NAME}
                    value={pet}
                    onChange={(e) => {
                        setSaved(false);
                        setPetDraft(e.target.value);
                    }}
                />
            </label>
            <button type="submit">Salvar</button>
            {saved && <p className={styles.ok}>Salvo!</p>}
        </form>
    );
};

const NotificationsStatus = () => {
    const { status } = useNotificationPermission();

    if (status === "granted") {
        return <p className={styles.ok}><PomyoIcon name="bell" /> Notificações ativadas. Você será avisado quando o tempo acabar{isNative ? "" : " (mantenha a aba aberta)"}.</p>;
    }
    if (status === "denied") {
        return (
            <div className={styles.warn} role="status">
                <strong><PomyoIcon name="bell" /> Notificações bloqueadas</strong>
                <p>
                    {isNative
                        ? "Sem elas, você não será avisado quando o tempo acabar com o app fechado. Para ativar: Configurações do Android → Apps → Pomyo → Notificações."
                        : "Sem elas, você não será avisado quando o tempo acabar. Para ativar, libere as notificações nas permissões do site, no navegador."}
                </p>
            </div>
        );
    }
    return (
        <div className={styles.warn} role="status">
            <strong><PomyoIcon name="bell" /> Notificações desativadas</strong>
            <p>Sem notificações, você não será avisado quando o tempo acabar{isNative ? " com o app fechado" : ""}.</p>
            <button type="button" onClick={() => void requestNotificationPermission()}>Ativar notificações</button>
        </div>
    );
};

export const Preferences = () => {
    const { cyclesUntilLong, autoStart, sound, vibration, reminders, keepAwake, alarm, theme, dailyReminderTime, taskReminders, streakAlerts, tamagotchi, update } = useSettings();
    const { isPro, openPaywall } = usePro();
    const preview = useThemePreview();
    // quem assina enquanto vê a prévia fica com o tema escolhido
    useEffect(() => {
        if (isPro && preview) {
            update({ theme: preview });
            setThemePreview(null);
        }
    }, [isPro, preview, update]);
    // texto livre enquanto digita; só valida e salva ao sair do campo
    const [cyclesDraft, setCyclesDraft] = useState<string | null>(null);
    const commitCycles = () => {
        if (cyclesDraft === null) return;
        const n = Math.min(8, Math.max(2, Math.round(Number(cyclesDraft)) || cyclesUntilLong));
        update({ cyclesUntilLong: n });
        setCyclesDraft(null);
    };

    return (
        <div className={styles.form}>
            <h2><PomyoIcon name="settings" /> Preferências</h2>

            {(isNative || webNotificationsSupported) && <NotificationsStatus />}

            <label>
                Pomodoros até o descanso longo
                <input
                    type="number"
                    inputMode="numeric"
                    min={2}
                    max={8}
                    value={cyclesDraft ?? String(cyclesUntilLong)}
                    onChange={(e) => {
                        setCyclesDraft(e.target.value);
                        const n = Math.round(Number(e.target.value));
                        if (e.target.value !== "" && n >= 2 && n <= 8) update({ cyclesUntilLong: n });
                    }}
                    onBlur={commitCycles}
                />
            </label>

            {([
                ["alarm", "Tocar alarme quando o tempo acabar", alarm],
                ["autoStart", "Iniciar a próxima fase automaticamente", autoStart],
                ["reminders", "Lembrete para iniciar um novo pomodoro", reminders],
                ["sound", "Sons", sound],
                ["vibration", "Vibração", vibration],
                ["keepAwake", "Manter a tela ligada com o timer rodando", keepAwake],
            ] as const).filter(([key]) => (key !== "keepAwake" || keepAwakeSupported) && (key !== "alarm" || isNative)).map(([key, label, value]) => (
                <label key={key} className={styles.switchRow}>
                    <span>{label}</span>
                    <input
                        type="checkbox"
                        role="switch"
                        checked={value}
                        onChange={(e) => update({ [key]: e.target.checked })}
                    />
                </label>
            ))}

            <label className={styles.switchRow}>
                <span>Modo tamagotchi</span>
                <input
                    type="checkbox"
                    role="switch"
                    checked={!!tamagotchi}
                    onChange={(e) => update({ tamagotchi: e.target.checked ? newCare() : null })}
                />
            </label>

            <label className={styles.switchRow}>
                <span>Lembrete diário para focar</span>
                <input
                    type="checkbox"
                    role="switch"
                    checked={dailyReminderTime !== ""}
                    onChange={(e) => {
                        update({ dailyReminderTime: e.target.checked ? "09:00" : "" });
                        if (e.target.checked) void requestNotificationPermission();
                    }}
                />
            </label>
            {dailyReminderTime && (
                <label>
                    Horário do lembrete
                    <input
                        type="time"
                        value={dailyReminderTime}
                        onChange={(e) => {
                            if (e.target.value) update({ dailyReminderTime: e.target.value });
                        }}
                    />
                </label>
            )}
            <label className={styles.switchRow}>
                <span>Aviso de sequência em risco e meta diária (20h)</span>
                <input type="checkbox" role="switch" checked={streakAlerts} onChange={(e) => update({ streakAlerts: e.target.checked })} />
            </label>
            <label className={styles.switchRow}>
                <span>Lembrete das tarefas do dia (9h)</span>
                <input type="checkbox" role="switch" checked={taskReminders} onChange={(e) => update({ taskReminders: e.target.checked })} />
            </label>

            <Select
                label="Tema"
                value={preview ?? (isPro ? theme : "classic")}
                options={THEMES.map(([id, name]) => ({ value: id, label: name, locked: !isPro && id !== "classic" }))}
                onChange={(id) => {
                    if (isPro) update({ theme: id });
                    else setThemePreview(id === "classic" ? null : id); // prévia: não salva
                }}
            />
            {!isPro && preview && (
                <>
                    <p className={styles.hint}>
                        <PomyoIcon name="eye" /> Prévia do tema {THEMES.find(([id]) => id === preview)?.[1]}. Ela não é salva: ao sair desta tela, volta ao Clássico.
                    </p>
                    <button type="button" onClick={openPaywall}><PomyoIcon name="star" /> Salvar com o Pomyo Pro</button>
                </>
            )}
        </div>
    );
};

const SYNC_LABEL = {
    idle: "Aguardando",
    syncing: "Sincronizando…",
    ok: "Sincronizado",
    error: "Falha ao sincronizar. Tente novamente.",
} as const;

export const CloudAccount = () => {
    const { available, loading, user, signInWithEmail, signInWithGoogle, signOut } = useAuth();
    const { status, lastSyncAt, syncNow } = useSync();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    if (!available) {
        return (
            <div className={styles.form}>
                <h2><PomyoIcon name="cloud" /> Sincronização</h2>
                <p className={styles.hint}>Indisponível nesta versão. Seus dados ficam neste aparelho.</p>
            </div>
        );
    }

    if (loading) return null;

    if (user) {
        return (
            <div className={styles.form}>
                <h2><PomyoIcon name="cloud" /> Sincronização</h2>
                <p className={styles.hint}>Conectado como {user.email}</p>
                <p className={styles.ok} role="status">
                    {SYNC_LABEL[status]}
                    {lastSyncAt && status === "ok" ? ` às ${new Date(lastSyncAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : ""}
                </p>
                <button type="button" onClick={syncNow}>Sincronizar agora</button>
                <button type="button" className={styles.danger} onClick={() => void signOut()}>
                    Sair (os dados continuam neste aparelho)
                </button>
            </div>
        );
    }

    const run = async (fn: () => Promise<void>, ok = "") => {
        setMessage("");
        try {
            await fn();
            setMessage(ok);
        } catch {
            setMessage("Não foi possível entrar. Tente novamente.");
        }
    };

    return (
        <form
            className={styles.form}
            onSubmit={(e) => {
                e.preventDefault();
                void run(() => signInWithEmail(email.trim()), "Enviamos um link de acesso para o seu e-mail.");
            }}
        >
            <h2><PomyoIcon name="cloud" /> Sincronização (opcional)</h2>
            <p className={styles.hint}>
                Entre para fazer backup e usar suas tarefas em outros aparelhos. Sem conta, tudo continua funcionando neste aparelho.
            </p>
            <label>
                E-mail
                <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </label>
            <button type="submit">Enviar link de acesso</button>
            <button type="button" className={styles.danger} onClick={() => void run(signInWithGoogle)}>
                Continuar com Google
            </button>
            {message && <p className={styles.ok} role="status">{message}</p>}
        </form>
    );
};
