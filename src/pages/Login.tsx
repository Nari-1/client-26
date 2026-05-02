import { useState } from "react";
import { toast } from "sonner";

const LoginPage = () => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [audience, setAudience] = useState<"influencer" | "client">("influencer");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(mode === "login" ? "Logged in (demo)." : "Account created (demo).");
  };

  return (
    <section className="container-editorial pt-16 pb-32">
      <div className="grid md:grid-cols-12 gap-12">
        {/* Left: Pitch */}
        <div className="md:col-span-6 bg-surface border border-border p-10 md:p-14">
          <div className="eyebrow mb-6">Join GoldenMaxMedia</div>
          <h1 className="headline-serif text-4xl md:text-5xl mb-10">
            Two sides. <span className="italic text-primary">One platform.</span>
          </h1>

          <div className="grid grid-cols-2 gap-2 mb-8">
            {(["influencer", "client"] as const).map((a) => (
              <button
                key={a}
                onClick={() => setAudience(a)}
                className={`py-3 text-[11px] uppercase tracking-[0.2em] border transition-colors ${
                  audience === a
                    ? "border-primary text-primary bg-primary/5"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {a === "influencer" ? "For Influencers" : "For Clients"}
              </button>
            ))}
          </div>

          {audience === "influencer" ? (
            <ul className="space-y-3 text-foreground/85">
              <li className="flex gap-3"><span className="text-primary">→</span> Create your profile</li>
              <li className="flex gap-3"><span className="text-primary">→</span> Showcase your work</li>
              <li className="flex gap-3"><span className="text-primary">→</span> Get brand deals</li>
              <li className="flex gap-3"><span className="text-primary">→</span> Earn from collaborations</li>
            </ul>
          ) : (
            <ul className="space-y-3 text-foreground/85">
              <li className="flex gap-3"><span className="text-primary">→</span> Discover influencers</li>
              <li className="flex gap-3"><span className="text-primary">→</span> Book services</li>
              <li className="flex gap-3"><span className="text-primary">→</span> Manage campaigns</li>
              <li className="flex gap-3"><span className="text-primary">→</span> Track results in one place</li>
            </ul>
          )}
        </div>

        {/* Right: Form */}
        <div className="md:col-span-6 md:pt-6">
          <div className="flex gap-8 mb-10 border-b border-border">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`pb-4 text-xs uppercase tracking-[0.25em] transition-colors border-b-2 -mb-px ${
                  mode === m ? "text-primary border-primary" : "text-muted-foreground border-transparent"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            {mode === "register" && (
              <input
                required
                placeholder="Full name"
                className="w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none"
              />
            )}
            <input
              required
              type="email"
              placeholder="Email"
              className="w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none"
            />
            <input
              required
              type="password"
              placeholder="Password"
              className="w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none"
            />
            <button
              type="submit"
              className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors"
            >
              {mode === "login" ? "Login" : "Register"}
            </button>
            <p className="text-xs text-muted-foreground text-center">
              {mode === "login" ? "New here?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => setMode(mode === "login" ? "register" : "login")}
                className="text-primary uppercase tracking-[0.2em]"
              >
                {mode === "login" ? "Register" : "Login"}
              </button>
            </p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
