import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { logger } from "@/lib/logger";
import { X } from "lucide-react";
import { toast } from "sonner";

const getAdminClient = () => createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface Profile { id: string; name: string; email: string; role: string; status: string; }
interface TalentProfile {
  id: string; user_id: string; name: string; category: string; skills: string;
  followers: string; engagement_rate: string; bio: string; previous_work: string;
  pricing: string; basic_rate: string; premium_rate: string; expert_rate: string;
  request_quote: boolean; image_url: string; work_image_url: string;
  experience: string; phone: string; email: string; instagram_id: string; status: string;
}
interface Booking {
  id: string; status: string; created_at: string; amount: number; tier: string | null;
  razorpay_payment_id: string | null;
  client_user_id: string; talent_user_id: string;
}
interface ClientProfile {
  user_id: string; company_name: string; contact_person: string | null;
  email: string | null; phone: string | null; industry: string | null;
  city: string | null; state: string | null; country: string | null;
}

type Tab = "talents" | "users" | "bookings";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400",
  approved: "bg-green-500/10 text-green-400",
  active: "bg-green-500/10 text-green-400",
  in_progress: "bg-blue-500/10 text-blue-400",
  completed: "bg-primary/10 text-primary",
  rejected: "bg-red-500/10 text-red-400",
};

const TALENT_STATUSES = ["pending", "approved", "active", "rejected"] as const;
type TalentStatus = typeof TALENT_STATUSES[number];
type ProfileStatus = "pending" | "approved" | "active" | "rejected";

const BOOKING_STATUSES = ["pending", "approved", "in_progress", "completed", "rejected"];

const AdminPanel = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [talents, setTalents] = useState<TalentProfile[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("talents");
  const [filter, setFilter] = useState<"all" | "influencer" | "client">("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookingClient, setBookingClient] = useState<ClientProfile | null>(null);
  const [bookingTalent, setBookingTalent] = useState<TalentProfile | null>(null);
  const [bookingClientProfile, setBookingClientProfile] = useState<Profile | null>(null);
  const [updatingBooking, setUpdatingBooking] = useState(false);
  const [bookingFilter, setBookingFilter] = useState<string>("all");
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionStorage.getItem("admin_auth")) { navigate("/admin"); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    const db = getAdminClient();
    const [{ data: profileData }, { data: talentData }, { data: bookingData }] = await Promise.all([
      db.from("profiles").select("*"),
      db.from("talent_profiles").select("*"),
      db.from("booking_requets").select("*").order("created_at", { ascending: false }),
    ]);
    setProfiles(profileData ?? []);
    setTalents(talentData ?? []);
    setBookings(bookingData ?? []);
    setLoading(false);
  };

  const updateProfileStatus = async (id: string, status: ProfileStatus) => {
    const { error } = await getAdminClient().from("profiles").update({ status }).eq("id", id);
    if (error) {
      logger.error("Failed to update profile status", error);
      toast.error(`Failed: ${error.message}`);
    } else {
      setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      toast.success(`Status updated to ${status}`);
    }
  };

  const updateTalentStatus = async (id: string, status: TalentStatus) => {
    const db = getAdminClient();
    const { error } = await db.from("talent_profiles").update({ status }).eq("id", id);
    if (error) {
      logger.error("Failed to update talent status", error);
      toast.error(`Failed: ${error.message}`);
      return;
    }
    setTalents((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    toast.success(`Status updated to ${status}`);

    // Notify influencer
    const talent = talents.find((t) => t.id === id);
    if (talent?.user_id) {
      await db.from("notifications").insert({
        user_id: talent.user_id,
        type: "talent_status",
        message: status === "approved" || status === "active"
          ? "Your talent profile has been approved! You are now live on the platform."
          : "Your talent profile was rejected. Please update and resubmit.",
        read: false,
        created_at: new Date().toISOString(),
      });
    }
  };

  const deleteTalent = async (id: string) => {
    if (!confirm("Delete this talent profile?")) return;
    const { error } = await getAdminClient().from("talent_profiles").delete().eq("id", id);
    if (error) logger.error("Failed to delete talent", error);
    else setTalents((prev) => prev.filter((t) => t.id !== id));
  };

  const openBookingDetail = async (b: Booking) => {
    setSelectedBooking(b);
    setBookingClient(null);
    setBookingTalent(null);
    setBookingClientProfile(null);
    const db = getAdminClient();
    const [{ data: cp }, { data: tp }, { data: prof }] = await Promise.all([
      db.from("client_profiles").select("*").eq("user_id", b.client_user_id).maybeSingle(),
      db.from("talent_profiles").select("*").or(`user_id.eq.${b.talent_user_id},id.eq.${b.talent_user_id}`).maybeSingle(),
      db.from("profiles").select("*").eq("id", b.client_user_id).maybeSingle(),
    ]);
    // Merge client_profiles with profiles fallback
    const merged = cp ? {
      ...cp,
      email: cp.email || prof?.email || null,
    } : (prof ? {
      user_id: prof.id, company_name: prof.name,
      contact_person: null, email: prof.email,
      phone: null, industry: null, city: null, state: null, country: null,
    } : null);
    setBookingClient(merged ?? null);
    setBookingTalent(tp ?? null);
    setBookingClientProfile(prof ?? null);
  };

  const updateBookingStatus = async (id: string, status: string) => {
    setUpdatingBooking(true);
    const db = getAdminClient();
    const { error } = await db.from("booking_requets").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { logger.error("Failed to update booking status", error); setUpdatingBooking(false); return; }

    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b));
    if (selectedBooking?.id === id) setSelectedBooking((b) => b ? { ...b, status } : b);

    // Notify influencer
    const booking = bookings.find((b) => b.id === id);
    if (booking) {
      const talentUserId = bookingTalent?.user_id || booking.talent_user_id;
      const statusMessages: Record<string, string> = {
        approved: "Your booking has been approved by the admin!",
        in_progress: "Your campaign is now in progress.",
        completed: "Your campaign has been completed. Great work!",
        rejected: "A booking for you has been rejected.",
      };
      if (statusMessages[status]) {
        await db.from("notifications").insert({
          user_id: talentUserId,
          type: "booking_status",
          message: statusMessages[status],
          read: false,
          created_at: new Date().toISOString(),
        });
      }
    }
    setUpdatingBooking(false);
  };

  const logout = () => { sessionStorage.removeItem("admin_auth"); navigate("/admin"); };
  const filtered = filter === "all" ? profiles : profiles.filter((p) => p.role === filter);
  const counts = {
    users: profiles.length,
    influencers: profiles.filter((p) => p.role === "influencer").length,
    clients: profiles.filter((p) => p.role === "client").length,
    pendingTalents: talents.filter((t) => t.status === "pending").length,
    approvedTalents: talents.filter((t) => t.status === "approved" || t.status === "active").length,
    notProcessed: bookings.filter((b) => b.status === "pending").length,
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
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-10">
          {[
            { label: "Total Users", value: counts.users },
            { label: "Influencers", value: counts.influencers },
            { label: "Clients", value: counts.clients },
            { label: "Pending Talent", value: counts.pendingTalents },
            { label: "Approved Talent", value: counts.approvedTalents },
            { label: "Not Processed", value: counts.notProcessed, highlight: counts.notProcessed > 0 },
          ].map((s) => (
            <div key={s.label} className={`border bg-surface p-6 ${ (s as any).highlight ? "border-yellow-500/50" : "border-border"}`}>
              <div className={`text-3xl font-serif mb-1 ${ (s as any).highlight ? "text-yellow-400" : "text-primary"}`}>{s.value}</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-border mb-8">
          {(["talents", "users", "bookings"] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`pb-4 text-xs uppercase tracking-[0.25em] border-b-2 -mb-px transition-colors ${
                tab === t ? "text-primary border-primary" : "text-muted-foreground border-transparent"
              }`}>
              {t === "talents" ? `Talent Approvals (${talents.length})`
                : t === "users" ? `All Users (${profiles.length})`
                : `Bookings (${bookings.length})`}
            </button>
          ))}
        </div>

        {loading ? <p className="text-muted-foreground text-sm">Loading...</p> : (

          /* ── TALENTS TAB ── */
          tab === "talents" ? (
            talents.length === 0 ? <p className="text-muted-foreground text-sm">No talent submissions yet.</p> : (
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
                        <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${STATUS_COLORS[t.status] ?? STATUS_COLORS.pending}`}>{t.status}</span>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground mb-4">
                        {[["Followers", t.followers], ["Engagement", t.engagement_rate], ["Skills", t.skills],
                          ["Experience", t.experience], ["Phone", t.phone], ["Email", t.email],
                          ["Instagram", t.instagram_id], ["Basic", t.basic_rate], ["Premium", t.premium_rate], ["Expert", t.expert_rate],
                        ].filter(([, v]) => v).map(([label, value]) => (
                          <div key={label}><span className="text-foreground/50 text-[10px] uppercase tracking-widest">{label}: </span>{value}</div>
                        ))}
                      </div>
                      {t.work_image_url && <img src={t.work_image_url} alt="work" className="w-full h-20 object-cover border border-border mb-4" />}
                      <div className="flex gap-2 flex-wrap">
                        {TALENT_STATUSES.filter((s) => s !== t.status).map((s) => (
                          <button key={s} onClick={() => updateTalentStatus(t.id, s)}
                            className={`flex-1 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                              s === "approved" || s === "active" ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                              : s === "rejected" ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                              : "bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20"
                            }`}>
                            {s}
                          </button>
                        ))}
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

          /* ── USERS TAB ── */
          ) : tab === "users" ? (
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
              {filtered.length === 0 ? <p className="text-muted-foreground text-sm">No users found.</p> : (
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
                            <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${STATUS_COLORS[p.status] ?? STATUS_COLORS.pending}`}>{p.status}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-2">
                              {(["pending", "approved", "active", "rejected"] as ProfileStatus[]).filter((s) => s !== p.status).map((s) => (
                                <button key={s} onClick={() => updateProfileStatus(p.id, s)}
                                  className={`text-[10px] uppercase tracking-[0.2em] transition-colors ${
                                    s === "approved" || s === "active" ? "text-green-400 hover:text-green-300"
                                    : s === "rejected" ? "text-red-400 hover:text-red-300"
                                    : "text-yellow-400 hover:text-yellow-300"
                                  }`}>
                                  {s}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>

          /* ── BOOKINGS TAB ── */
          ) : (
            (() => {
              const filteredBookings = bookingFilter === "all" ? bookings : bookings.filter((b) => b.status === bookingFilter);
              return bookings.length === 0 ? <p className="text-muted-foreground text-sm">No bookings yet.</p> : (
                <>
                  {/* Booking status filter */}
                  <div className="flex flex-wrap gap-3 mb-6">
                    {["all", ...BOOKING_STATUSES].map((s) => {
                      const count = s === "all" ? bookings.length : bookings.filter((b) => b.status === s).length;
                      return (
                        <button key={s} onClick={() => setBookingFilter(s)}
                          className={`px-4 py-2 text-[10px] uppercase tracking-[0.2em] border transition-colors ${
                            bookingFilter === s ? "border-primary text-primary" : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                          }`}>
                          {s.replace("_", " ")} ({count})
                        </button>
                      );
                    })}
                  </div>
                  <div className="border border-border overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-surface border-b border-border">
                        <tr>
                          {["Txn ID", "Amount", "Tier", "Status", "Date", "Actions"].map((h) => (
                            <th key={h} className="text-left px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-normal">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.map((b, i) => (
                          <tr key={b.id} className={`border-b border-border ${i % 2 === 0 ? "bg-background" : "bg-surface"}`}>
                            <td className="px-5 py-4 font-mono text-[11px] text-muted-foreground">{b.razorpay_payment_id ?? "—"}</td>
                            <td className="px-5 py-4 tabular-nums">₹{Number(b.amount).toLocaleString("en-IN")}</td>
                            <td className="px-5 py-4 text-[11px] uppercase tracking-[0.15em]">{b.tier ?? "—"}</td>
                            <td className="px-5 py-4">
                              <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${STATUS_COLORS[b.status] ?? STATUS_COLORS.pending}`}>{b.status.replace("_", " ")}</span>
                              {b.status === "pending" && <div className="text-[9px] uppercase tracking-widest text-yellow-400 mt-1">Not Processed</div>}
                              {b.status === "in_progress" && <div className="text-[9px] uppercase tracking-widest text-blue-400 mt-1">Influencer Accepted</div>}
                            </td>
                            <td className="px-5 py-4 text-muted-foreground text-xs">
                              {new Date(b.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </td>
                            <td className="px-5 py-4">
                              <button onClick={() => openBookingDetail(b)}
                                className="text-[10px] uppercase tracking-[0.2em] text-primary hover:text-white transition-colors">
                                Details
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredBookings.length === 0 && (
                          <tr><td colSpan={6} className="px-5 py-8 text-center text-muted-foreground text-sm">No bookings with this status.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()
          )
        )}
      </div>

      {/* ── BOOKING DETAIL MODAL ── */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setSelectedBooking(null)}>
          <div className="bg-background border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-1">Booking Detail</div>
                <div className="font-mono text-xs text-muted-foreground">{selectedBooking.razorpay_payment_id ?? "No Txn ID"}</div>
              </div>
              <button onClick={() => setSelectedBooking(null)}><X className="size-5 text-muted-foreground hover:text-foreground" /></button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status + Amount */}
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">Amount</div>
                  <div className="font-serif text-2xl text-primary">₹{Number(selectedBooking.amount).toLocaleString("en-IN")}</div>
                  {selectedBooking.tier && <div className="text-xs text-muted-foreground mt-1">{selectedBooking.tier} Package</div>}
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Change Status</div>
                  <div className="flex flex-wrap gap-2">
                    {BOOKING_STATUSES.map((s) => (
                      <button key={s} disabled={updatingBooking || selectedBooking.status === s}
                        onClick={() => updateBookingStatus(selectedBooking.id, s)}
                        className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] border transition-colors disabled:opacity-40 ${
                          selectedBooking.status === s ? "border-primary text-primary" : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                        }`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Client Details */}
                <div className="border border-border p-5">
                  <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-4">Client</div>
                  {bookingClient ? (
                    <div className="space-y-2 text-sm">
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Company: </span>{bookingClient.company_name}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Contact: </span>{bookingClient.contact_person ?? "—"}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Email: </span>{bookingClient.email ?? bookingClientProfile?.email ?? "—"}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Phone: </span>{bookingClient.phone ?? "—"}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Industry: </span>{bookingClient.industry ?? "—"}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Location: </span>
                        {[bookingClient.city, bookingClient.state, bookingClient.country].filter(Boolean).join(", ") || "—"}
                      </div>
                    </div>
                  ) : <p className="text-muted-foreground text-xs">Loading...</p>}
                </div>

                {/* Influencer Details */}
                <div className="border border-border p-5">
                  <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-4">Influencer</div>
                  {bookingTalent ? (
                    <div className="space-y-2 text-sm">
                      {bookingTalent.image_url && (
                        <img src={bookingTalent.image_url} alt={bookingTalent.name} className="w-16 h-16 object-cover border border-border mb-3" />
                      )}
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Name: </span>{bookingTalent.name}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Category: </span>{bookingTalent.category}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Email: </span>{bookingTalent.email ?? "—"}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Phone: </span>{bookingTalent.phone ?? "—"}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Instagram: </span>{bookingTalent.instagram_id ?? "—"}</div>
                      <div><span className="text-muted-foreground text-[10px] uppercase tracking-widest">Followers: </span>{bookingTalent.followers ?? "—"}</div>
                    </div>
                  ) : <p className="text-muted-foreground text-xs">Loading...</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
