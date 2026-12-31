import type { Todo } from "../contexts/types";
import { DEFAULT_DURATIONS } from "../components/Timer/Timer";
import { migrateLook } from "../lib/pomi/companions/catalog";
import { DEFAULT_LOOK } from "../lib/petLook";
import type {
    FocusSession,
    Settings,
    SessionRepository,
    SettingsRepository,
    TodoRepository,
} from "./types";

const TODOS_KEY = "todos";
const SETTINGS_KEY = "pomodoro:settings";
const SESSIONS_KEY = "pomodoro:sessions";

export const DEFAULT_SETTINGS: Settings = {
    durations: DEFAULT_DURATIONS,
    userName: "",
    cyclesUntilLong: 4,
    autoStart: false,
    sound: true,
    vibration: true,
    theme: "classic",
    dailyGoalMinutes: 0,
    petName: "",
    petLook: DEFAULT_LOOK,
    tamagotchi: null,
    reminders: true,
    dailyReminderTime: "",
    taskReminders: true,
    streakAlerts: true,
    keepAwake: false,
    alarm: true,
    onboarded: false,
    acceptedTermsAt: null,
    ageGroup: null,
    updatedAt: "",
};

function readJson<T>(key: string): T | null {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
    } catch {
        return null;
    }
}

export const localTodoRepository: TodoRepository = {
    async list() {
        const todos = readJson<Todo[]>(TODOS_KEY);
        return Array.isArray(todos)
            ? todos.map((t) => ({ ...t, updatedAt: t.updatedAt ?? t.createdAt }))
            : [];
    },
    async save(todos) {
        localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    },
};

export const localSettingsRepository: SettingsRepository = {
    async load() {
        const saved = readJson<Partial<Settings>>(SETTINGS_KEY);
        const settings: Settings = {
            ...DEFAULT_SETTINGS,
            ...saved,
            durations: { ...DEFAULT_DURATIONS, ...saved?.durations },
            petLook: migrateLook({ ...DEFAULT_LOOK, ...saved?.petLook }),
        };
        return settings;
    },
    async save(settings) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    },
};

export const localSessionRepository: SessionRepository = {
    async list() {
        const sessions = readJson<FocusSession[]>(SESSIONS_KEY);
        return Array.isArray(sessions) ? sessions : [];
    },
    async add(session) {
        const sessions = await this.list();
        localStorage.setItem(SESSIONS_KEY, JSON.stringify([...sessions, session]));
    },
    async saveAll(sessions) {
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    },
    async clear() {
        localStorage.removeItem(SESSIONS_KEY);
    },
};
