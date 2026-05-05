import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Check, Lock } from "lucide-react";

const ClientDashboard = () => {
  const { user, profile, logout, loading } = useAuth();
  const navigate = useNavigate();
  const isSubscribed = profile?.subscription_status === "active";

  useEffect(() => {
    if (!loading && !user) navigate("/login/client");
    if (!loading && user && profile && profile.role !== "client") navigate("/influencer/dashboard");
  }, [user, profile, loading]);

  if (loading) return null;

  return (
    <section className="container-editorial pt-16 pb-32">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <div className="eyebrow mb-2">Client Dashboard</div>
          <h1 className="headline-serif text-4xl">Welcome, <span className="text-primary italic">{profile?.name}</span></h1>
        </div>
        <button
          onClick={async () => { await logout(); navigate("/login/client"); }}
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Subscription Status */}
      <div className={`border p-6 mb-10 max-w-3xl ${
        isSubscribed ? "border-green-500/30 bg-green-500/5" : "border-yellow-500/30 bg-yellow-500/5"
      }`}>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Subscription Status</div>
            <div className={`text-xl font-serif uppercase tracking-widest flex items-center gap-2 ${
              isSubscribed ? "text-green-400" : "text-yellow-400"
            }`}>
              {isSubscribed ? <Check className="size-5" /> : <Lock className="size-5" />}
              {isSubscribed ? "Active" : "Basic (Free)"}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {isSubscribed
                ? "You have full access to all talent profiles."
                : "Upgrade to view full talent profiles and contact information."}
            </p>
          </div>
          {!isSubscribed && (
            <button onClick={() => navigate("/subscription")}
              className="px-8 py-3 text-[11px] uppercase tracking-[0.2em] bg-primary text-primary-foreground hover:bg-white transition-colors">
              Upgrade — ₹300
            </button>
          )}
        </div>
      </div>

      <div className="mb-10">
        <p className="text-muted-foreground text-lg mb-2">What are you looking for?</p>
        <div className="h-px w-16 bg-primary mb-10" />
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-3xl">
        {/* Hire Talent */}
        <Link
          to="/talent"
          className="group border border-border bg-surface p-10 hover:border-primary transition-colors duration-300 relative"
        >
          {!isSubscribed && (
            <div className="absolute top-4 right-4">
              <Lock className="size-5 text-yellow-400" />
            </div>
          )}
          <div className="text-primary text-3xl font-serif mb-4">01</div>
          <h2 className="font-serif text-2xl mb-3 group-hover:text-primary transition-colors">Hire Talent</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Browse 650+ influencers, celebrities, photographers and creative professionals.
          </p>
          <div className="mt-6 text-[11px] uppercase tracking-[0.2em] text-primary">Browse Talent →</div>
        </Link>

        {/* Services */}
        <Link
          to="/services"
          className="group border border-border bg-surface p-10 hover:border-primary transition-colors duration-300"
        >
          <div className="text-primary text-3xl font-serif mb-4">02</div>
          <h2 className="font-serif text-2xl mb-3 group-hover:text-primary transition-colors">Services</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            SEO, Meta Ads, Social Media Marketing, Video Production and more.
          </p>
          <div className="mt-6 text-[11px] uppercase tracking-[0.2em] text-primary">Explore Services →</div>
        </Link>
      </div>
    </section>
  );
};

export default ClientDashboard;
