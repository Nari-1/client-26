import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Eye, EyeOff } from "lucide-react";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) toast.error(error.message);
    else { toast.success("Password updated! Please login."); navigate("/login"); }
    setLoading(false);
  };

  const ic = "w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none text-foreground pr-10";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-serif text-2xl text-primary block mb-10">
          GoldenMax<span className="text-foreground">Media</span>
        </Link>
        <div className="eyebrow mb-4">Reset Password</div>
        <h1 className="font-serif text-3xl mb-8">Set new password</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input required type={showPassword ? "text" : "password"} placeholder="New password"
              value={password} onChange={(e) => setPassword(e.target.value)} className={ic} />
            <button type="button" onClick={() => setShowPassword((v) => !v)}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1">
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50">
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
