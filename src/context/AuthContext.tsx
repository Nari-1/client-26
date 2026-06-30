import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { authLog } from "../log/authLog";

interface Profile {
  id: string;
  name: string;
  email: string;
  role: "influencer" | "client";
  status: string;
}

interface Subscription {
  user_id: string;
  status: string;
  plan: string;
  started_at: string;
  expires_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  subscription: Subscription | null;
  loading: boolean;
  isSubscriptionActive: boolean;
  login: (email: string, password: string, expectedRole?: "influencer" | "client") => Promise<string | null>;
  register: (email: string, password: string, name: string, role: "influencer" | "client") => Promise<string | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

// Check subscription active: user_id must exist in subscriptions table AND today within expires_at
const checkSubscriptionActive = (subscription: Subscription | null): boolean => {
  if (!subscription) return false;
  if (subscription.status !== "active") return false;
  const today = new Date();
  const expiry = new Date(subscription.expires_at);
  authLog.debug("checkSubscriptionActive", { today: today.toISOString(), expiry: expiry.toISOString(), result: today <= expiry });
  return today <= expiry;
};

const AuthContext = createContext<AuthContextType>(null!);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const manualLoginInProgress = useRef(false);
  const latestUserId = useRef<string | null>(null);

  const fetchProfile = async (userId: string) => {
    authLog.debug("fetchProfile: fetching", userId);
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();

  console.log("Profile data:", data);
  console.log("Profile error:", error);
    if (error) { authLog.error("fetchProfile: error", error.message); return null; }
    authLog.info("fetchProfile: result", { id: data?.id, role: data?.role });
    if (latestUserId.current === userId) setProfile(data ?? null);
    return data;
  };

  const fetchSubscription = async (userId: string) => {
    authLog.debug("fetchSubscription: fetching for userId", userId);
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();
    if (error) { authLog.error("fetchSubscription: error", error.message); return null; }
    authLog.info("fetchSubscription: result", {
      found: !!data,
      status: data?.status,
      expires_at: data?.expires_at,
    });
    if (latestUserId.current === userId) setSubscription(data ?? null);
    return data;
  };

  useEffect(() => {
    authLog.info("getSession: initializing auth");
    supabase.auth.getSession().then(async ({ data }) => {
      const sessionUser = data.session?.user ?? null;
      authLog.debug("getSession: session found", { userId: sessionUser?.id ?? null });
      latestUserId.current = sessionUser?.id ?? null;
      setSession(data.session);
      setUser(sessionUser);
      if (sessionUser) {
        await Promise.all([
          fetchProfile(sessionUser.id),
          fetchSubscription(sessionUser.id),
        ]);
      }
      authLog.info("getSession: loading complete");
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      authLog.debug("onAuthStateChange", { event: _event, userId: session?.user?.id ?? null });
      setSession(session);
      setUser(session?.user ?? null);
      latestUserId.current = session?.user?.id ?? null;
      if (!manualLoginInProgress.current) {
        if (session?.user) {
          fetchProfile(session.user.id);
          fetchSubscription(session.user.id);
        } else {
          setProfile(null);
          setSubscription(null);
          authLog.info("onAuthStateChange: user signed out");
        }
      } else {
        authLog.debug("onAuthStateChange: skipped — manual login in progress");
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string, expectedRole?: "influencer" | "client") => {
    authLog.info("login: attempt", { email, expectedRole });
    manualLoginInProgress.current = true;
    if (expectedRole) {
      const table = expectedRole === "influencer" ? "influencer" : "client";
      const { data: roleRecord } = await supabase.from(table).select("email").eq("email", email).maybeSingle();
      if (!roleRecord) {
        manualLoginInProgress.current = false;
        return `This email is not registered as a ${expectedRole}. Please use the correct login page or register.`;
      }
    }

    const { error, data } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      authLog.error("login: failed", error.message);
      manualLoginInProgress.current = false;
      if (error.message.toLowerCase().includes("email not confirmed"))
        return "Please confirm your email before logging in. Check your inbox.";
      return "Invalid credentials. Please check your email and password.";
    }

    const authUser = data.user;
    latestUserId.current = authUser?.id ?? null;

    if (authUser) {
  const role =expectedRole ||
    (authUser.user_metadata?.role as "client" | "influencer");
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", authUser.id)
    .maybeSingle();

  if (!existing) {
  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .insert({
      id: authUser.id,
      email: authUser.email,
      name: authUser.user_metadata?.name ?? email,
      role,
      status: role === "influencer" ? "pending" : "approved",
    })
    .select();

  console.log("Inserted profile:", profileData);
  console.log("Insert error:", profileError);
}
}

    if (authUser) {
      await Promise.all([
        fetchProfile(authUser.id),
        fetchSubscription(authUser.id),
      ]);
    }
    authLog.info("login: success", { userId: authUser?.id });
    manualLoginInProgress.current = false;
    return null;
  };

  const register = async (email: string, password: string, name: string, role: "influencer" | "client") => {
    const table = role === "influencer" ? "influencer" : "client";
    const { data: existing } = await supabase.from(table).select("email").eq("email", email).maybeSingle();
    if (existing) return `This email is already registered as a ${role}. Please login instead.`;

    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name, role } } });
    if (error) return error.message;

    const userId = data.user?.id;
    if (!userId) return "Registration failed. Please try again.";

    const { error: tableError } = await supabase.from(table).insert({ email, name });
    if (tableError) return tableError.message;

    await supabase.from("profiles").upsert({
      id: userId, email, name, role,
      status: role === "influencer" ? "pending" : "approved",
    });

    if (data.session) {
      await supabase.auth.signOut();
      setProfile(null);
      setSubscription(null);
      setUser(null);
      setSession(null);
      latestUserId.current = null;
    }
    return null;
  };

  const logout = async () => {
    authLog.info("logout: signing out");
    latestUserId.current = null;
    await supabase.auth.signOut();
    setProfile(null);
    setSubscription(null);
  };

  const refreshProfile = async () => {
    const uid = latestUserId.current;
    if (!uid) { authLog.warn("refreshProfile: no userId"); return; }
    authLog.debug("refreshProfile: refreshing", uid);
    await Promise.all([
      fetchProfile(uid),
      fetchSubscription(uid),
    ]);
    authLog.info("refreshProfile: done");
  };

  const isSubscriptionActive = checkSubscriptionActive(subscription);
  authLog.debug("AuthContext render", {
    userId: user?.id ?? null,
    loading,
    isSubscriptionActive,
    subscription_status: subscription?.status,
    subscription_expires_at: subscription?.expires_at,
  });

  return (
    <AuthContext.Provider value={{ user, session, profile, subscription, loading, isSubscriptionActive, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
