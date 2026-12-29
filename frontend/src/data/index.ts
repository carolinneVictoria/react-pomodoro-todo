// Ponto único de troca de implementação (local → remota quando houver login).
export {
    localTodoRepository as todoRepository,
    localSettingsRepository as settingsRepository,
    localSessionRepository as sessionRepository,
    DEFAULT_SETTINGS,
} from "./local";
export type { ThemeId, Settings, AgeGroup, Care, FocusSession, TodoRepository, SettingsRepository, SessionRepository } from "./types";
