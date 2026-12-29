import type { Todo } from "../contexts/types";
import type { Durations, PomodoroMode } from "../components/Timer/Timer";
import type { PetLook } from "../lib/petLook";

export type ThemeId = "classic" | "dark" | "matcha" | "lavender" | "night" | "lovely";

export type AgeGroup = "under13" | "teen" | "adult";

// modo tamagotchi: instantes em ISO; awayAt preenchido = fugiu
export type Care = { since: string; fedAt: string; pattedAt?: string; playedAt: string; awayAt: string | null };

export type Settings = {
    durations: Durations;
    userName: string;
    cyclesUntilLong: number;
    autoStart: boolean;
    sound: boolean;
    vibration: boolean;
    // temas além do "classic" são Pro; sem Pro, a UI renderiza "classic" (a escolha é mantida)
    theme: ThemeId;
    // meta diária de foco em minutos (Pro); 0 = sem meta
    dailyGoalMinutes: number;
    // nome do bichinho (vazio = "Pomyo")
    petName: string;
    // visual escolhido; itens bloqueados são ignorados só na exibição
    petLook: PetLook;
    // cuidados do bichinho; null = modo desligado
    tamagotchi: Care | null;
    // convite para iniciar um novo pomodoro depois do fim de uma fase
    reminders: boolean;
    // horário "HH:MM" do lembrete diário para focar ("" = desligado)
    dailyReminderTime: string;
    // aviso das tarefas com data (Pro)
    taskReminders: boolean;
    // aviso de sequência em risco / meta diária
    streakAlerts: boolean;
    // mantém a tela acesa com o cronômetro rodando; fica apenas neste aparelho
    keepAwake: boolean;
    // fim de fase toca como alarme (Android); fica apenas neste aparelho
    alarm: boolean;
    onboarded: boolean;
    acceptedTermsAt: string | null;
    // só a faixa etária é guardada (nunca a data de nascimento); fica apenas neste aparelho
    ageGroup: AgeGroup | null;
    updatedAt: string;
};

export type FocusSession = {
    id: string;
    mode: PomodoroMode;
    startedAt: string;
    durationS: number;
    todoId?: string;
};

// Contratos assíncronos: a implementação local (hoje localStorage, depois
// Capacitor Preferences) e a remota (Supabase) são intercambiáveis.
export interface TodoRepository {
    list(): Promise<Todo[]>;
    save(todos: Todo[]): Promise<void>;
}

export interface SettingsRepository {
    load(): Promise<Settings>;
    save(settings: Settings): Promise<void>;
}

export interface SessionRepository {
    list(): Promise<FocusSession[]>;
    add(session: FocusSession): Promise<void>;
    saveAll(sessions: FocusSession[]): Promise<void>;
    clear(): Promise<void>;
}
