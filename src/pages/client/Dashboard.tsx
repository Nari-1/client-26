import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Check, Lock, Building2, Mail, Phone, MapPin, Globe } from "lucide-react";
import { supabase } from "@/lib/supabase";

type ClientProfile = {
  user_id: string;
  company_name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
  logo_url: string | null;
  industry: string | null;
  description: string | null;
  is_active: boolean | null;
};

const ClientDashboard = () => {
  const { user, profile, logout, loading, refreshProfile, isSubscriptionActive } = useAuth();
  const navigate = useNavigate();
  const isSubscribed = isSubscriptionActive;

  const [clientProfile, setClientProfile] = useState<ClientProfile | null>(null);
  const [fetchingClientProfile, setFetchingClientProfile] = useState(false);



  useEffect(() => {
    if (!loading && !user) navigate("/login/client");
    if (!loading && user && profile && profile.role !== "client") navigate("/influencer/dashboard");
  }, [user, profile, loading, navigate]);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setFetchingClientProfile(true);
      const { data, error } = await supabase
        .from("client_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        // Keep dashboard usable even if fetch fails.
        setClientProfile(null);
        setFetchingClientProfile(false);
        return;
      }

      setClientProfile((data as ClientProfile) ?? null);
      setFetchingClientProfile(false);
    };

    if (user) load();
  }, [user]);

  const hasCompany = useMemo(
    () => Boolean(clientProfile?.company_name && clientProfile.company_name.trim().length > 0),
    [clientProfile]
  );


  useEffect(() => {
    if (loading || fetchingClientProfile) return;
    if (user && profile?.role === "client" && !hasCompany) {
      navigate("/client/details");
    }
  }, [user, profile, loading, fetchingClientProfile, hasCompany, navigate]);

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
              Upgrade — ₹1
            </button>
          )}
        </div>
      </div>

      {/* Saved client details */}
      <div className="border border-border bg-surface p-6 mb-10 max-w-3xl">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
              Your Client Details
            </div>
            <div className="font-serif text-2xl">
              {clientProfile?.company_name}
            </div>
            <div className="text-sm text-muted-foreground mt-2">
              {clientProfile?.industry ? clientProfile.industry : "—"}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/client/details")}
            className="px-6 py-3 text-[11px] uppercase tracking-[0.2em] border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
          >
            Edit details
          </button>
        </div>

        <div className="mt-6 grid md:grid-cols-2 gap-6 text-sm">
          <div className="flex gap-3 items-start">
            <Building2 className="size-4 text-primary mt-1" />
            <div>
              <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">Contact person</div>
              <div>{clientProfile?.contact_person ?? "—"}</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <Mail className="size-4 text-primary mt-1" />
            <div>
              <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">Email</div>
              <div>{clientProfile?.email ?? "—"}</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <Phone className="size-4 text-primary mt-1" />
            <div>
              <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">Phone</div>
              <div>{clientProfile?.phone ?? "—"}</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <MapPin className="size-4 text-primary mt-1" />
            <div>
              <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">Location</div>
              <div>
                {[clientProfile?.city, clientProfile?.state, clientProfile?.country]
                  .filter(Boolean)
                  .join(", ") || "—"}
              </div>
            </div>
          </div>
        </div>

        {clientProfile?.description && (
          <div className="mt-6">
            <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">About</div>
            <p className="text-sm mt-2 leading-relaxed">{clientProfile.description}</p>
          </div>
        )}

        {clientProfile?.website && (
          <div className="mt-4">
            <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">Website</div>
            <a
              className="text-sm text-primary hover:underline inline-flex items-center gap-2"
              href={clientProfile.website}
              target="_blank"
              rel="noreferrer"
            >
              <Globe className="size-4" />
              {clientProfile.website}
            </a>
          </div>
        )}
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
