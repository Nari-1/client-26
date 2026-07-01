import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link, useSearchParams, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Check, Lock, Building2, Mail, Phone, MapPin, Globe, Clock, CheckCircle2, XCircle } from "lucide-react";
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

type Booking = {
  id: string;
  talent_user_id: string;
  status: string;
  amount: number;
  razorpay_payment_id: string | null;
  created_at: string;
  talent_name?: string;
  talent_image?: string;
};

const STATUS_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending:    { label: "Pending",    icon: <Clock className="size-4" />,         color: "text-yellow-400" },
  approved:   { label: "Approved",   icon: <CheckCircle2 className="size-4" />,  color: "text-green-400" },
  in_progress:{ label: "In Progress",icon: <Clock className="size-4" />,         color: "text-blue-400" },
  completed:  { label: "Completed",  icon: <CheckCircle2 className="size-4" />,  color: "text-primary" },
  rejected:   { label: "Rejected",   icon: <XCircle className="size-4" />,       color: "text-red-400" },
};

const TABS = ["overview", "hired"] as const;
type Tab = typeof TABS[number];

const ClientDashboard = () => {
  const { user, profile, logout, loading, isSubscriptionActive } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const isSubscribed = isSubscriptionActive;

  const activeTab: Tab = (searchParams.get("tab") as Tab) ?? "overview";

  const [clientProfile, setClientProfile] = useState<ClientProfile | null>(null);
  const [fetchingClientProfile, setFetchingClientProfile] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/login/client");
    if (!loading && user && profile && profile.role !== "client") navigate("/influencer/dashboard");
  }, [user, profile, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    setFetchingClientProfile(true);
    supabase.from("client_profiles").select("*").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => { setClientProfile((data as ClientProfile) ?? null); setFetchingClientProfile(false); });
  }, [user]);

  const hasCompany = useMemo(
    () => Boolean(clientProfile?.company_name && clientProfile.company_name.trim().length > 0),
    [clientProfile]
  );

  useEffect(() => {
    if (loading || fetchingClientProfile) return;
    if (user && profile?.role === "client" && !hasCompany && location.pathname !== "/client/details") {
      navigate("/client/details");
    }
  }, [user, profile, loading, fetchingClientProfile, hasCompany, navigate, location.pathname]);

  // Load bookings when hired tab is active
  useEffect(() => {
    if (activeTab !== "hired" || !user) return;
    setLoadingBookings(true);
    supabase
      .from("booking_requets")
      .select("*")
      .eq("client_user_id", user.id)
      .order("created_at", { ascending: false })
      .then(async ({ data }) => {
        if (!data) { setBookings([]); setLoadingBookings(false); return; }

        // Enrich with talent name + image from talent_profiles
        const enriched = await Promise.all(
          data.map(async (b: any) => {
            const { data: tp } = await supabase
              .from("talent_profiles")
              .select("name, image_url")
              .eq("user_id", b.talent_user_id)
              .maybeSingle();
            return { ...b, talent_name: tp?.name ?? "Unknown", talent_image: tp?.image_url ?? null };
          })
        );
        setBookings(enriched);
        setLoadingBookings(false);
      });
  }, [activeTab, user]);

  if (loading) return null;

  const setTab = (tab: Tab) => setSearchParams({ tab });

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

      {/* Tabs */}
      <div className="flex gap-0 border-b border-border mb-10">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setTab(tab)}
            className={`px-8 py-3 text-[11px] uppercase tracking-[0.2em] border-b-2 transition-colors ${
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "overview" ? "Overview" : "Hired Talent"}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {activeTab === "overview" && (
        <>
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

          {/* Client Details */}
          <div className="border border-border bg-surface p-6 mb-10 max-w-3xl">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Your Client Details</div>
                <div className="font-serif text-2xl">{clientProfile?.company_name}</div>
                <div className="text-sm text-muted-foreground mt-2">{clientProfile?.industry ?? "—"}</div>
              </div>
              <button type="button" onClick={() => navigate("/client/details")}
                className="px-6 py-3 text-[11px] uppercase tracking-[0.2em] border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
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
                  <div>{[clientProfile?.city, clientProfile?.state, clientProfile?.country].filter(Boolean).join(", ") || "—"}</div>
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
                <a className="text-sm text-primary hover:underline inline-flex items-center gap-2"
                  href={clientProfile.website} target="_blank" rel="noreferrer">
                  <Globe className="size-4" />{clientProfile.website}
                </a>
              </div>
            )}
          </div>

          <div className="mb-10">
            <p className="text-muted-foreground text-lg mb-2">What are you looking for?</p>
            <div className="h-px w-16 bg-primary mb-10" />
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl">
            <Link to="/talent"
              className="group border border-border bg-surface p-10 hover:border-primary transition-colors duration-300 relative">
              {!isSubscribed && (
                <div className="absolute top-4 right-4"><Lock className="size-5 text-yellow-400" /></div>
              )}
              <div className="text-primary text-3xl font-serif mb-4">01</div>
              <h2 className="font-serif text-2xl mb-3 group-hover:text-primary transition-colors">Hire Talent</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Browse 650+ influencers, celebrities, photographers and creative professionals.
              </p>
              <div className="mt-6 text-[11px] uppercase tracking-[0.2em] text-primary">Browse Talent →</div>
            </Link>

            <Link to="/services"
              className="group border border-border bg-surface p-10 hover:border-primary transition-colors duration-300">
              <div className="text-primary text-3xl font-serif mb-4">02</div>
              <h2 className="font-serif text-2xl mb-3 group-hover:text-primary transition-colors">Services</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                SEO, Meta Ads, Social Media Marketing, Video Production and more.
              </p>
              <div className="mt-6 text-[11px] uppercase tracking-[0.2em] text-primary">Explore Services →</div>
            </Link>
          </div>
        </>
      )}

      {/* ── HIRED TALENT TAB ── */}
      {activeTab === "hired" && (
        <div className="max-w-4xl">
          <div className="eyebrow mb-6">Your Hired Team</div>

          {loadingBookings ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : bookings.length === 0 ? (
            <div className="border border-border bg-surface p-10 text-center">
              <p className="text-muted-foreground mb-4">You haven't hired any talent yet.</p>
              <Link to="/talent"
                className="inline-block bg-primary text-primary-foreground px-8 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-white transition-colors">
                Browse Talent
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => {
                const cfg = STATUS_CONFIG[b.status] ?? STATUS_CONFIG["pending"];
                const progress =
                  b.status === "completed"   ? 100 :
                  b.status === "in_progress" ? 60  :
                  b.status === "approved"    ? 30  : 10;

                return (
                  <div key={b.id} className="border border-border bg-surface p-6 flex gap-6 items-start">
                    {b.talent_image ? (
                      <img src={b.talent_image} alt={b.talent_name}
                        className="size-16 object-cover border border-border flex-shrink-0" />
                    ) : (
                      <div className="size-16 bg-background border border-border flex items-center justify-center text-muted-foreground text-xs flex-shrink-0">
                        No Photo
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                        <div>
                          <div className="font-serif text-xl">{b.talent_name}</div>
                          <div className="text-xs text-muted-foreground mt-1">
                            Booked on {new Date(b.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </div>
                        </div>
                        <div className={`flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] font-medium ${cfg.color}`}>
                          {cfg.icon}{cfg.label}
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="mb-3">
                        <div className="flex justify-between text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-1">
                          <span>Progress</span><span>{progress}%</span>
                        </div>
                        <div className="h-1.5 bg-border rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Amount paid: <span className="text-foreground tabular-nums">₹{b.amount}</span></span>
                        {b.razorpay_payment_id && (
                          <span className="font-mono text-[10px]">Txn: {b.razorpay_payment_id}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default ClientDashboard;
