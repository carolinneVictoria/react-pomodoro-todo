import { createClient } from "@supabase/supabase-js";
import { Capacitor } from "@capacitor/core";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isNative = Capacitor.isNativePlatform();

// Sem as variáveis de ambiente o app funciona normalmente, só sem login/sincronização.
export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes("SUA_URL_AQUI"));

export const supabase = isSupabaseConfigured
    ? createClient(url!, anonKey!, {
        auth: {
            flowType: "pkce",
            // no app nativo o retorno chega por deep link e é tratado em AuthProvider
            detectSessionInUrl: !isNative,
        },
    })
    : null;

// TROCAR junto com o appId do capacitor.config.ts e o scheme do AndroidManifest.xml.
const NATIVE_REDIRECT = "br.com.seudominio.pomodoro://auth-callback";

export const authRedirectUrl = (path = "") =>
    isNative ? NATIVE_REDIRECT : `${window.location.origin}${path}`;
