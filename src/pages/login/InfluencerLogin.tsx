import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const InfluencerLogin = () => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (mode === "login") {
      const error = await login(email, password);
      if (error) toast.error(error);
      else { toast.success("Welcome back!"); navigate("/influencer/dashboard"); }
    } else {
      const error = await register(email, password, name, "influencer");
      if (error) toast.error(error);
      else { toast.success("Account created! Please login."); setMode("login"); }
    }
    setLoading(false);
  };

  const ic = "w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none text-foreground";

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex md:w-1/2 bg-surface border-r border-border flex-col justify-between p-14">
        <Link to="/" className="font-serif text-2xl text-primary">GoldenMax<span className="text-foreground">Media</span></Link>
        <div>
          <div className="eyebrow mb-4">For Influencers</div>
          <h2 className="headline-serif text-5xl mb-8">Grow your <span className="italic text-primary">brand.</span></h2>
          <ul className="space-y-4 text-foreground/80">
            <li className="flex gap-3"><span className="text-primary">→</span> Create your talent profile</li>
            <li className="flex gap-3"><span className="text-primary">→</span> Get discovered by top brands</li>
            <li className="flex gap-3"><span className="text-primary">→</span> Manage campaigns in one place</li>
            <li className="flex gap-3"><span className="text-primary">→</span> Earn from collaborations</li>
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">
          Are you a client?{" "}
          <Link to="/login/client" className="text-primary uppercase tracking-[0.2em]">Login here</Link>
        </p>
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm">
          <div className="eyebrow mb-4">Influencer Portal</div>
          <h1 className="font-serif text-3xl mb-8">{mode === "login" ? "Welcome back" : "Join as Influencer"}</h1>
          <div className="flex gap-6 border-b border-border mb-8">
            {(["login", "register"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`pb-4 text-xs uppercase tracking-[0.25em] border-b-2 -mb-px transition-colors ${mode === m ? "text-primary border-primary" : "text-muted-foreground border-transparent"}`}>
                {m}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="space-y-6">
            {mode === "register" && (
              <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className={ic} />
            )}
            <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={ic} />
            <input required type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={ic} />
            <button type="submit" disabled={loading}
              className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50">
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
            </button>
          </form>
          <p className="text-xs text-muted-foreground text-center mt-6">
            Are you a client?{" "}
            <Link to="/login/client" className="text-primary uppercase tracking-[0.2em]">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default InfluencerLogin;
