import { createContext, useContext, useEffect, useState } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface Profile {
  id: string;
  name: string;
  email: string;
  role: "influencer" | "client";
  status: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string, expectedRole?: "influencer" | "client") => Promise<string | null>;
  register: (email: string, password: string, name: string, role: "influencer" | "client") => Promise<string | null>;
  logout: () => Promise<void>;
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
    const { error, data } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed")) {
        return "Please confirm your email before logging in. Check your inbox.";
      }
      return "Invalid credentials. Please check your email and password.";
    }
    const user = data.user;
    if (user) {
      const { data: prof } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      // if profile missing, create it from auth metadata
      if (!prof) {
        const meta = user.user_metadata;
        if (meta?.role && meta?.name) {
          await supabase.from("profiles").insert({
            id: user.id,
            email: user.email,
            name: meta.name,
            role: meta.role,
            status: meta.role === "influencer" ? "pending" : "approved",
          });
          await fetchProfile(user.id);
          return null;
        }
        await supabase.auth.signOut();
        return "Profile not found. Please register again.";
      }
      if (expectedRole && prof.role !== expectedRole) {
        await supabase.auth.signOut();
        return `This email is registered as a ${prof.role}. Please use the ${prof.role} login page.`;
      }
      await fetchProfile(user.id);
    }
    return null;
  };

  const register = async (email: string, password: string, name: string, role: "influencer" | "client") => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, role } },
    });
    if (error) return error.message;
    if (data.user && data.user.identities?.length === 0) {
      return "This email is already registered. Please login instead.";
    }
    // profile is created automatically by DB trigger
    if (data.session) {
      await fetchProfile(data.user!.id);
    }
    return null;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
