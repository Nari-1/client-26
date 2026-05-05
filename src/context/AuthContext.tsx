import { createContext, useContext, useEffect, useState } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface Profile {
  id: string;
  name: string;
  email: string;
  role: "influencer" | "client";
  status: string;
  subscription_status?: string;
  subscription_plan?: string;
  subscription_expires_at?: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string, expectedRole?: "influencer" | "client") => Promise<string | null>;
  register: (email: string, password: string, name: string, role: "influencer" | "client") => Promise<string | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>(null!);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
    setProfile(data ?? null);
    return data;
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) fetchProfile(data.session.user.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setProfile(null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string, expectedRole?: "influencer" | "client") => {
    if (expectedRole) {
      const table = expectedRole === "influencer" ? "influencer" : "client";
      const { data: roleRecord } = await supabase.from(table).select("email").eq("email", email).maybeSingle();
      if (!roleRecord) {
        return `This email is not registered as a ${expectedRole}. Please use the correct login page or register.`;
      }
    }

    const { error, data } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed"))
        return "Please confirm your email before logging in. Check your inbox.";
      return "Invalid credentials. Please check your email and password.";
    }

    const authUser = data.user;
    if (authUser && expectedRole) {
      // Create profile if missing, otherwise update role
      const { data: existing } = await supabase.from("profiles").select("id").eq("id", authUser.id).maybeSingle();
      if (!existing) {
        await supabase.from("profiles").insert({
          id: authUser.id,
          email: authUser.email,
          name: authUser.user_metadata?.name ?? email,
          role: expectedRole,
          status: expectedRole === "influencer" ? "pending" : "approved",
        });
      } else {
        await supabase.from("profiles").update({ role: expectedRole }).eq("id", authUser.id);
      }
    }

    // Always fetch fresh profile after login
    if (authUser) await fetchProfile(authUser.id);

    return null;
  };

  const register = async (email: string, password: string, name: string, role: "influencer" | "client") => {
    const table = role === "influencer" ? "influencer" : "client";
    const { data: existing } = await supabase.from(table).select("email").eq("email", email).maybeSingle();
    if (existing) {
      return `This email is already registered as a ${role}. Please login instead.`;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, role } },
    });
    if (error) return error.message;

    const userId = data.user?.id;
    if (!userId) return "Registration failed. Please try again.";

    const { error: tableError } = await supabase.from(table).insert({ email, name });
    if (tableError) return tableError.message;

    await supabase.from("profiles").upsert({
      id: userId, email, name, role,
      status: role === "influencer" ? "pending" : "approved",
    });

    if (data.session) await fetchProfile(userId);
    return null;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.id);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
