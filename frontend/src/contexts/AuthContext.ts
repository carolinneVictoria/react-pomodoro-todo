import { createContext } from "react";
import type { User } from "@supabase/supabase-js";

export type AuthContextType = {
    available: boolean;
    loading: boolean;
    user: User | null;
    signInWithEmail: (email: string, redirectPath?: string) => Promise<void>;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
    deleteAccount: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | null>(null);
