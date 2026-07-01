import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  pending:     "bg-yellow-500/10 text-yellow-400",
  approved:    "bg-green-500/10 text-green-400",
  in_progress: "bg-blue-500/10 text-blue-400",
  completed:   "bg-primary/10 text-primary",
  rejected:    "bg-red-500/10 text-red-400",
};

const InfluencerBookings = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "in_progress" | "pending" | "completed">("all");

  useEffect(() => {
    if (!loading && !user) navigate("/login/influencer");
    if (!loading && profile && profile.role !== "influencer") navigate("/client/dashboard");
  }, [user, profile, loading]);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    supabase
      .from("booking_requets")
      .select("*")
      .eq("talent_user_id", user.id)
      .order("created_at", { ascending: false })
      .then(async ({ data }) => {
        if (!data) { setBookings([]); setFetching(false); return; }
        const enriched = await Promise.all(data.map(async (b: any) => {
          const [{ data: cp }, { data: prof }] = await Promise.all([
            supabase.from("client_profiles")
              .select("company_name,contact_person,email,phone,industry,city,state,country")
              .eq("user_id", b.client_user_id).maybeSingle(),
            supabase.from("profiles")
              .select("name,email")
              .eq("id", b.client_user_id).maybeSingle(),
          ]);
          return { ...b, client: cp ?? null, clientProfile: prof ?? null };
        }));
        setBookings(enriched);
        setFetching(false);
      });
  }, [user]);

  // Real-time: notify on new booking
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("influencer-bookings-" + user.id)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "booking_requets",
        filter: `talent_user_id=eq.${user.id}`,
      }, async (payload) => {
        const b = payload.new as any;
        // Fetch client details for new booking
        const [{ data: cp }, { data: prof }] = await Promise.all([
          supabase.from("client_profiles").select("company_name,contact_person,email,phone,industry,city,state,country").eq("user_id", b.client_user_id).maybeSingle(),
          supabase.from("profiles").select("name,email").eq("id", b.client_user_id).maybeSingle(),
        ]);
        const enriched = { ...b, client: cp ?? null, clientProfile: prof ?? null };
        setBookings((prev) => [enriched, ...prev]);
        // Insert notification
        await supabase.from("notifications").insert({
          user_id: user.id,
          type: "new_booking",
          message: `New booking from ${cp?.company_name || prof?.name || "a client"} — ${b.tier || ""} ₹${Number(b.amount).toLocaleString("en-IN")}`,
          read: false,
          created_at: new Date().toISOString(),
        });
        toast.success("New booking received!");
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const handleAction = async (bookingId: string, action: "processed" | "not_processed" | "completed") => {
    setProcessing(bookingId);
    const statusMap = { processed: "in_progress", not_processed: "pending", completed: "completed" };
    const newStatus = statusMap[action];
    const { error } = await supabase
      .from("booking_requets")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", bookingId);
    if (error) { toast.error("Failed: " + error.message); setProcessing(null); return; }
    setBookings((prev) => prev.map((b) => b.id === bookingId ? { ...b, status: newStatus } : b));
    const labels = { processed: "Marked as In Progress", not_processed: "Marked as Not Processed", completed: "Marked as Completed" };
    toast.success(labels[action]);
    setProcessing(null);
  };

  if (loading || fetching) return (
    <section className="container-editorial pt-16">
      <div className="text-muted-foreground text-sm">Loading...</div>
    </section>
  );

  return (
    <section className="container-editorial pt-16 pb-32">
      <div className="mb-10">
        <div className="eyebrow mb-2">Influencer</div>
        <h1 className="headline-serif text-4xl">Client <span className="text-primary italic">Bookings</span></h1>
      </div>

      {bookings.length === 0 ? (
        <div className="border border-border bg-surface p-10 text-center max-w-xl">
          <p className="text-muted-foreground">No bookings yet.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 mb-6">
            {(["all", "in_progress", "pending", "completed"] as const).map((f) => {
              const labels = { all: "All", in_progress: "Processed", pending: "Not Processed", completed: "Completed" };
              const count = f === "all" ? bookings.length : bookings.filter((b) => b.status === f).length;
              return (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-4 py-2 text-[10px] uppercase tracking-[0.2em] border transition-colors ${
                    filter === f ? "border-primary text-primary" : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                  }`}>
                  {labels[f]} ({count})
                </button>
              );
            })}
          </div>
        <div className="space-y-6 max-w-4xl">
          {(filter === "all" ? bookings : bookings.filter((b) => b.status === filter)).map((b) => {
            const clientName     = b.client?.company_name || b.clientProfile?.name || "—";
            const clientEmail    = b.client?.email || b.clientProfile?.email || "—";
            const clientContact  = b.client?.contact_person || "—";
            const clientPhone    = b.client?.phone || "—";
            const clientIndustry = b.client?.industry || "—";
            const clientLocation = [b.client?.city, b.client?.state, b.client?.country].filter(Boolean).join(", ") || "—";

            return (
              <div key={b.id} className="border border-border bg-surface p-6">
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">Booking</div>
                    <div className="font-serif text-xl">{clientName}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(b.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                  <span className={`text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 ${STATUS_COLORS[b.status] ?? STATUS_COLORS.pending}`}>
                    {b.status.replace("_", " ")}
                  </span>
                </div>

                {/* Details grid */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="border border-border p-4 space-y-3">
                    <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-2">Client Details</div>
                    {[
                      ["Company",  clientName],
                      ["Contact",  clientContact],
                      ["Email",    clientEmail],
                      ["Phone",    clientPhone],
                      ["Industry", clientIndustry],
                      ["Location", clientLocation],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
                        <div className="text-sm text-foreground">{value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="border border-border p-4 space-y-3">
                    <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-2">Plan Details</div>
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Plan / Tier</div>
                      <div className="text-sm text-foreground">{b.tier || "—"}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Amount</div>
                      <div className="font-serif text-2xl text-primary">₹{Number(b.amount).toLocaleString("en-IN")}</div>
                    </div>
                    {b.razorpay_payment_id && (
                      <div>
                        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Transaction ID</div>
                        <div className="text-xs font-mono text-muted-foreground">{b.razorpay_payment_id}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action buttons — 3 stages */}
                {b.status !== "completed" && b.status !== "rejected" && (
                  <div className="flex gap-3 flex-wrap">
                    {b.status !== "in_progress" && (
                      <button
                        disabled={processing === b.id}
                        onClick={() => handleAction(b.id, "processed")}
                        className="flex-1 py-3 text-[11px] uppercase tracking-[0.2em] bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors disabled:opacity-50">
                        ✓ Processed
                      </button>
                    )}
                    <button
                      disabled={processing === b.id}
                      onClick={() => handleAction(b.id, "not_processed")}
                      className="flex-1 py-3 text-[11px] uppercase tracking-[0.2em] bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 transition-colors disabled:opacity-50">
                      ✗ Not Processed
                    </button>
                    {b.status === "in_progress" && (
                      <button
                        disabled={processing === b.id}
                        onClick={() => handleAction(b.id, "completed")}
                        className="flex-1 py-3 text-[11px] uppercase tracking-[0.2em] bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50">
                        ✓ Completed
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        </>
      )}
    </section>
  );
};

export default InfluencerBookings;
