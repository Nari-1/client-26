import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { logger } from "@/lib/logger";

const getAdminClient = () => createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface Profile {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

interface TalentProfile {
  id: string;
  user_id: string;
  name: string;
  category: string;
  skills: string;
  followers: string;
  engagement_rate: string;
  bio: string;
  previous_work: string;
  pricing: string;
  basic_rate: string;
  premium_rate: string;
  expert_rate: string;
  request_quote: boolean;
  image_url: string;
  work_image_url: string;
  experience: string;
  phone: string;
  email: string;
  instagram_id: string;
  status: string;
}

interface BookingRequest {
  id: string;
  status: string;
  created_at: string;

  client_name: string;
  client_email: string;

  talent_name: string;
  talent_email: string;

  talent_profile_name: string;
  category: string;
}

const AdminPanel = () => {
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [talents, setTalents] = useState<TalentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"users" | "talents">("talents");
  const [filter, setFilter] = useState<"all" | "influencer" | "client">("all");
  const navigate = useNavigate();
  
  

  useEffect(() => {
    if (!sessionStorage.getItem("admin_auth")) {
      navigate("/admin");
      return;
    }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    const db = getAdminClient();
    logger.info("Fetching all data");

    const [{ data: profileData, error: profileError }, { data: talentData, error: talentError }] = await Promise.all([
      db.from("profiles").select("*"),
      db.from("talent_profiles").select("*"),
    ]);

    if (profileError) logger.error("Profiles error", { message: profileError.message });
    else logger.info("Profiles fetched", { count: profileData?.length ?? 0 });

    if (talentError) logger.error("Talents error", { message: talentError.message });
    else logger.info("Talents fetched", { count: talentData?.length ?? 0 });

    setProfiles(profileData ?? []);
    setTalents(talentData ?? []);
    setLoading(false);
  };

  const updateProfileStatus = async (id: string, status: "approved" | "rejected") => {
    const { error } = await getAdminClient().from("profiles").update({ status }).eq("id", id);
    if (error) logger.error("Failed to update profile status", error);
    else setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const updateTalentStatus = async (id: string, status: "approved" | "rejected") => {
    const { error } = await getAdminClient().from("talent_profiles").update({ status }).eq("id", id);
    if (error) logger.error("Failed to update talent status", error);
    else setTalents((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const deleteTalent = async (id: string) => {
    if (!confirm("Delete this talent profile?")) return;
    const { error } = await getAdminClient().from("talent_profiles").delete().eq("id", id);
    if (error) logger.error("Failed to delete talent", error);
    else setTalents((prev) => prev.filter((t) => t.id !== id));
  };

  const logout = () => {
    sessionStorage.removeItem("admin_auth");
    navigate("/admin");
  };

  const filtered = filter === "all" ? profiles : profiles.filter((p) => p.role === filter);

  const counts = {
    users: profiles.length,
    influencers: profiles.filter((p) => p.role === "influencer").length,
    clients: profiles.filter((p) => p.role === "client").length,
    pendingTalents: talents.filter((t) => t.status === "pending").length,
    approvedTalents: talents.filter((t) => t.status === "approved").length,
  };
  

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-1">Admin Panel</div>
          <h1 className="font-serif text-2xl">GoldenMaxMedia</h1>
        </div>
        <div className="flex gap-4">
          <button onClick={fetchAll} className="text-xs uppercase tracking-[0.2em] text-primary hover:text-white transition-colors">Refresh</button>
          <button onClick={() => navigate("/admin/logs")} className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">Logs</button>
          <button onClick={logout} className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">Logout</button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-8 py-10">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          {[
            { label: "Total Users", value: counts.users },
            { label: "Influencers", value: counts.influencers },
            { label: "Clients", value: counts.clients },
            { label: "Pending Talent", value: counts.pendingTalents },
            { label: "Approved Talent", value: counts.approvedTalents },
          ].map((s) => (
            <div key={s.label} className="border border-border bg-surface p-6">
              <div className="text-3xl font-serif text-primary mb-1">{s.value}</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-border mb-8">
          {(["talents", "users"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`pb-4 text-xs uppercase tracking-[0.25em] border-b-2 -mb-px transition-colors ${
                tab === t ? "text-primary border-primary" : "text-muted-foreground border-transparent"
              }`}>
              {t === "talents" ? `Talent Submissions (${talents.length})` : `All Users (${profiles.length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : tab === "talents" ? (
          talents.length === 0 ? (
            <p className="text-muted-foreground text-sm">No talent submissions yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {talents.map((t) => (
                <div key={t.id} className="border border-border bg-surface overflow-hidden">
                  {t.image_url && (
                    <div className="aspect-[4/3] overflow-hidden">
                      <img src={t.image_url} alt={t.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-serif text-xl">{t.name}</h3>
                        <div className="text-[10px] uppercase tracking-[0.2em] text-primary mt-1">{t.category}</div>
                      </div>
                      <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${
                        t.status === "approved" ? "bg-green-500/10 text-green-400"
                        : t.status === "rejected" ? "bg-red-500/10 text-red-400"
                        : "bg-yellow-500/10 text-yellow-400"
                      }`}>{t.status}</span>
                    </div>
                    <div className="space-y-1 text-sm text-muted-foreground mb-4">
                      {t.followers && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Followers: </span>{t.followers}</div>}
                      {t.engagement_rate && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Engagement: </span>{t.engagement_rate}</div>}
                      {t.skills && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Skills: </span>{t.skills}</div>}
                      {t.experience && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Experience: </span>{t.experience}</div>}
                      {t.phone && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Phone: </span>{t.phone}</div>}
                      {t.email && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Email: </span>{t.email}</div>}
                      {t.instagram_id && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Instagram: </span>{t.instagram_id}</div>}
                      {t.bio && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Bio: </span>{t.bio}</div>}
                      {t.previous_work && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Work: </span>{t.previous_work}</div>}
                      {t.request_quote ? (
                        <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Pricing: </span><span className="text-primary">Request Quote</span></div>
                      ) : t.pricing ? (
                        <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Pricing: </span><span className="text-primary">{t.pricing}</span></div>
                      ) : null}
                      {t.basic_rate && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Basic: </span>{t.basic_rate}</div>}
                      {t.premium_rate && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Premium: </span>{t.premium_rate}</div>}
                      {t.expert_rate && <div><span className="text-foreground/50 text-[10px] uppercase tracking-widest">Expert: </span>{t.expert_rate}</div>}
                    </div>
                    {t.work_image_url && (
                      <img src={t.work_image_url} alt="work" className="w-full h-20 object-cover border border-border mb-4" />
                    )}
                    <div className="flex gap-3">
                      {t.status !== "approved" && (
                        <button onClick={() => updateTalentStatus(t.id, "approved")}
                          className="flex-1 py-2 text-[10px] uppercase tracking-[0.2em] bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors">
                          Approve
                        </button>
                      )}
                      {t.status !== "rejected" && (
                        <button onClick={() => updateTalentStatus(t.id, "rejected")}
                          className="flex-1 py-2 text-[10px] uppercase tracking-[0.2em] bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                          Reject
                        </button>
                      )}
                      <button onClick={() => deleteTalent(t.id)}
                        className="py-2 px-4 text-[10px] uppercase tracking-[0.2em] bg-red-900/20 text-red-400 hover:bg-red-900/40 transition-colors">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <>
            <div className="flex gap-6 border-b border-border mb-8">
              {(["all", "influencer", "client"] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`pb-4 text-xs uppercase tracking-[0.25em] border-b-2 -mb-px transition-colors ${
                    filter === f ? "text-primary border-primary" : "text-muted-foreground border-transparent"
                  }`}>
                  {f} ({f === "all" ? counts.users : f === "influencer" ? counts.influencers : counts.clients})
                </button>
              ))}
            </div>
            {filtered.length === 0 ? (
              <p className="text-muted-foreground text-sm">No users found.</p>
            ) : (
              <div className="border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-surface border-b border-border">
                    <tr>
                      {["Name", "Email", "Role", "Status", "Actions"].map((h) => (
                        <th key={h} className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-normal">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p, i) => (
                      <tr key={p.id} className={`border-b border-border ${i % 2 === 0 ? "bg-background" : "bg-surface"}`}>
                        <td className="px-6 py-4 font-medium">{p.name}</td>
                        <td className="px-6 py-4 text-muted-foreground">{p.email}</td>
                        <td className="px-6 py-4"><span className="text-[10px] uppercase tracking-[0.2em] text-primary">{p.role}</span></td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${
                            p.status === "approved" ? "bg-green-500/10 text-green-400"
                            : p.status === "rejected" ? "bg-red-500/10 text-red-400"
                            : "bg-yellow-500/10 text-yellow-400"
                          }`}>{p.status}</span>
                        </td>
                        <td className="px-6 py-4">
                          {p.status !== "approved" && (
                            <button onClick={() => updateProfileStatus(p.id, "approved")}
                              className="text-[10px] uppercase tracking-[0.2em] text-green-400 hover:text-green-300 mr-4 transition-colors">Approve</button>
                          )}
                          {p.status !== "rejected" && (
                            <button onClick={() => updateProfileStatus(p.id, "rejected")}
                              className="text-[10px] uppercase tracking-[0.2em] text-red-400 hover:text-red-300 transition-colors">Reject</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
