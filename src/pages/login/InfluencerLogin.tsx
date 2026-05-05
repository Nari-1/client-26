import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { AuthForm } from "@/components/AuthForm";

const InfluencerLogin = () => {
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    const error = await login(email, password, "influencer");
    if (error) toast.error(error);
    else { toast.success("Welcome back!"); navigate("/influencer/dashboard"); }
    setLoading(false);
  };

  const handleRegister = async (email: string, password: string, name: string) => {
    setLoading(true);
    const error = await register(email, password, name, "influencer");
    if (error) toast.error(error);
    else {
      toast.success("Account created! Welcome!");
      navigate("/influencer/dashboard");
    }
    setLoading(false);
  };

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
          <AuthForm role="influencer" onLogin={handleLogin} onRegister={handleRegister} loading={loading} />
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
