import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { AuthContext, type AuthContextType } from "../../contexts/AuthContext";
import { authRedirectUrl, isSupabaseConfigured, supabase } from "../../lib/supabase";
import { isNative } from "../../lib/native";

const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(isSupabaseConfigured);

    useEffect(() => {
        if (!supabase) return;
        let active = true;

        supabase.auth.getSession().then(({ data }) => {
            if (!active) return;
            setUser(data.session?.user ?? null);
            setLoading(false);
        });
        const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        // retorno do login no app nativo (deep link com ?code=...)
        let removeListener: (() => void) | undefined;
        if (isNative) {
            void CapApp.addListener("appUrlOpen", async ({ url }) => {
                if (!url.includes("auth-callback")) return;
                const code = new URL(url).searchParams.get("code");
                if (code) await supabase!.auth.exchangeCodeForSession(code).catch(() => {});
                await Browser.close().catch(() => {});
            }).then((handle) => {
                removeListener = () => void handle.remove();
            });
        }

        return () => {
            active = false;
            sub.subscription.unsubscribe();
            removeListener?.();
        };
    }, []);

    const value = useMemo<AuthContextType>(() => ({
        available: isSupabaseConfigured,
        loading,
        user,
        async signInWithEmail(email, redirectPath = "") {
            if (!supabase) throw new Error("not_configured");
            const { error } = await supabase.auth.signInWithOtp({
                email,
                options: { emailRedirectTo: authRedirectUrl(redirectPath) },
            });
            if (error) throw error;
        },
        async signInWithGoogle() {
            if (!supabase) throw new Error("not_configured");
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: { redirectTo: authRedirectUrl(), skipBrowserRedirect: isNative },
            });
            if (error) throw error;
            if (isNative && data.url) await Browser.open({ url: data.url });
        },
        async signOut() {
            await supabase?.auth.signOut();
        },
        async deleteAccount() {
            if (!supabase) throw new Error("not_configured");
            const { error } = await supabase.functions.invoke("delete-account", { method: "POST" });
            if (error) throw error;
            await supabase.auth.signOut();
        },
    }), [loading, user]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
