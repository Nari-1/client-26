import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface AuthFormProps {
  role: "influencer" | "client";
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string, name: string) => Promise<void>;
  loading: boolean;
}

const ic = "w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none text-foreground placeholder:text-muted-foreground/50";

export const AuthForm = ({ role, onLogin, onRegister, loading }: AuthFormProps) => {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") await onLogin(email, password);
    else if (mode === "register") await onRegister(email, password, name);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error("Enter your email first."); return; }
    setForgotLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else { setForgotSent(true); toast.success("Password reset email sent!"); }
    setForgotLoading(false);
  };

  return (
    <div className="w-full max-w-sm">
      <div className="eyebrow mb-4">{role === "influencer" ? "Influencer Portal" : "Client Portal"}</div>
      <h1 className="font-serif text-3xl mb-8">
        {mode === "login" ? "Welcome back" : mode === "register" ? `Join as ${role === "influencer" ? "Influencer" : "Client"}` : "Reset Password"}
      </h1>

      {/* Tabs */}
      {mode !== "forgot" && (
        <div className="flex gap-6 border-b border-border mb-8">
          {(["login", "register"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)}
              className={`pb-4 text-xs uppercase tracking-[0.25em] border-b-2 -mb-px transition-colors ${mode === m ? "text-primary border-primary" : "text-muted-foreground border-transparent"}`}>
              {m}
            </button>
          ))}
        </div>
      )}

      {/* Forgot password form */}
      {mode === "forgot" ? (
        <div className="space-y-6">
          {forgotSent ? (
            <p className="text-sm text-muted-foreground">
              A password reset link has been sent to <span className="text-foreground">{email}</span>. Check your inbox.
            </p>
          ) : (
            <form onSubmit={handleForgot} className="space-y-6">
              <input required type="email" placeholder="Your email address" value={email}
                onChange={(e) => setEmail(e.target.value)} className={ic} />
              <button type="submit" disabled={forgotLoading}
                className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50">
                {forgotLoading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          )}
          <button onClick={() => setMode("login")}
            className="text-xs text-muted-foreground hover:text-primary transition-colors uppercase tracking-[0.2em]">
            ← Back to Login
          </button>
        </div>
      ) : (
        /* Login / Register form */
        <form onSubmit={handleSubmit} className="space-y-6">
          {mode === "register" && (
            <input required placeholder="Full name" value={name}
              onChange={(e) => setName(e.target.value)} className={ic} />
          )}
          <input required type="email" placeholder="Email" value={email}
            onChange={(e) => setEmail(e.target.value)} className={ic} />

          {/* Password with show/hide */}
          <div className="relative">
            <input required type={showPassword ? "text" : "password"} placeholder="Password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className={ic + " pr-10"} />
            <button type="button" onClick={() => setShowPassword((v) => !v)}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1">
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>

          {/* Forgot password link */}
          {mode === "login" && (
            <div className="text-right -mt-2">
              <button type="button" onClick={() => setMode("forgot")}
                className="text-xs text-muted-foreground hover:text-primary transition-colors uppercase tracking-[0.2em]">
                Forgot Password?
              </button>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50">
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
          </button>
        </form>
      )}
    </div>
  );
};
