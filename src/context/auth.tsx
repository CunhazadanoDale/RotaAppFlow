import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  use,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types/database";

type SignUpParams = {
  name: string;
  email: string;
  password: string;
};

type AuthResult = { error: string | null };

type SignUpResult = AuthResult & { needsConfirmation: boolean };

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (params: SignUpParams) => Promise<SignUpResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  updateProfileName: (name: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useSession() {
  const value = use(AuthContext);
  if (!value) {
    throw new Error("useSession precisa estar dentro de <SessionProvider />");
  }
  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function applySession(next: Session | null) {
      if (!active) return;
      setSession(next);

      if (next?.user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", next.user.id)
          .maybeSingle();
        if (active) setProfile(data ?? null);
      } else if (active) {
        setProfile(null);
      }

      if (active) setIsLoading(false);
    }

    supabase.auth.getSession().then(({ data }) => applySession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      applySession(next);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      isLoading,
      async signIn(email, password) {
        try {
          const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

          if (error) {
            return { error: error.message ?? "Não foi possível entrar." };
          }

          return { error: null };
        } catch (err) {
          console.error("Erro ao autenticar no Supabase:", err);

          const message = err instanceof Error ? err.message : String(err);
          const friendlyMessage =
            message.includes("fetch") || message.includes("ERR_NAME_NOT_RESOLVED")
              ? "Não foi possível conectar ao Supabase. Verifique a URL do projeto, a chave anônima e sua conexão com a internet."
              : message || "Não foi possível entrar.";

          return { error: friendlyMessage };
        }
      },
      async signUp({ name, email, password }) {
        try {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { name: name.trim(), role: "driver" } },
          });
          return {
            error: error?.message ?? null,
            needsConfirmation: !error && !data.session,
          };
        } catch (err) {
          console.error("Erro ao criar conta no Supabase:", err);
          const message = err instanceof Error ? err.message : String(err);
          return {
            error:
              message.includes("fetch") || message.includes("ERR_NAME_NOT_RESOLVED")
                ? "Não foi possível conectar ao Supabase. Verifique a URL do projeto, a chave anônima e sua conexão com a internet."
                : message || "Não foi possível criar a conta.",
            needsConfirmation: false,
          };
        }
      },
      async updatePassword(password) {
        const { error } = await supabase.auth.updateUser({ password });
        return { error: error?.message ?? null };
      },
      async updateProfileName(name) {
        if (!session?.user?.id) return { error: "Sem sessão ativa" };
        
        const { error } = await supabase
          .from("profiles")
          .update({ name: name.trim() })
          .eq("id", session.user.id);
          
        if (error) return { error: error.message };

        await supabase.auth.updateUser({ data: { name: name.trim() } });
        
        if (profile) {
          setProfile({ ...profile, name: name.trim() });
        }
        
        return { error: null };
      },
      async signOut() {
        await supabase.auth.signOut();
      },
    }),
    [session, profile, isLoading]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}


