import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const ClientDashboard = () => {
  const { user, profile, logout, loading } = useAuth();
  const navigate = useNavigate();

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

      <div className="mb-10">
        <p className="text-muted-foreground text-lg mb-2">What are you looking for?</p>
        <div className="h-px w-16 bg-primary mb-10" />
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-3xl">
        {/* Hire Talent */}
        <Link
          to="/talent"
          className="group border border-border bg-surface p-10 hover:border-primary transition-colors duration-300"
        >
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
