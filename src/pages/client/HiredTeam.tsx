import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Clock, CheckCircle2, XCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/layout/PageHeader";

type Booking = {
  id: string;
  talent_user_id: string;
  status: string;
  amount: number;
  tier: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
  talent_name?: string;
  talent_image?: string;
};

const STATUS_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending:     { label: "Pending",     icon: <Clock className="size-4" />,        color: "text-yellow-400" },
  approved:    { label: "Approved",    icon: <CheckCircle2 className="size-4" />, color: "text-green-400" },
  in_progress: { label: "In Progress", icon: <Clock className="size-4" />,        color: "text-blue-400" },
  completed:   { label: "Completed",   icon: <CheckCircle2 className="size-4" />, color: "text-primary" },
  rejected:    { label: "Rejected",    icon: <XCircle className="size-4" />,      color: "text-red-400" },
};

const progressMap: Record<string, number> = {
  pending: 10, approved: 30, in_progress: 60, completed: 100, rejected: 0,
};

const HiredTeam = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate("/login/client", { replace: true });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("booking_requets")
      .select("*")
      .eq("client_user_id", user.id)
      .order("created_at", { ascending: false })
      .then(async ({ data }) => {
        if (!data) { setBookings([]); setFetching(false); return; }
        const enriched = await Promise.all(
          data.map(async (b: any) => {
            const { data: tp } = await supabase
              .from("talent_profiles")
              .select("name, image_url")
              .or(`user_id.eq.${b.talent_user_id},id.eq.${b.talent_user_id}`)
              .maybeSingle();
            return { ...b, talent_name: tp?.name ?? "Unknown", talent_image: tp?.image_url ?? null };
          })
        );
        setBookings(enriched);
        setFetching(false);
      });
  }, [user]);

  if (loading || !user) return null;

  return (
    <>
      <PageHeader
        eyebrow="Client"
        title={<>Your Hired <span className="italic text-primary">Team</span></>}
        description="Track your bookings, campaign progress and payment history."
      />

      <section className="container-editorial pb-32">
        {fetching ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : bookings.length === 0 ? (
          <div className="border border-border bg-surface p-10 text-center max-w-lg mx-auto">
            <p className="text-muted-foreground mb-6">You haven't hired any talent yet.</p>
            <Link to="/talent"
              className="inline-block bg-primary text-primary-foreground px-8 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-white transition-colors">
              Browse Talent
            </Link>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl">
            {bookings.map((b) => {
              const cfg = STATUS_CONFIG[b.status] ?? STATUS_CONFIG["pending"];
              const progress = progressMap[b.status] ?? 10;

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
                    <div className="flex items-start justify-between gap-4 flex-wrap mb-1">
                      <div>
                        <div className="font-serif text-xl">{b.talent_name}</div>
                        {b.tier && (
                          <div className="text-[10px] uppercase tracking-[0.2em] text-primary mt-0.5">{b.tier} Package</div>
                        )}
                        <div className="text-xs text-muted-foreground mt-1">
                          Hired on {new Date(b.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </div>
                      </div>
                      <div className={`flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] font-medium ${cfg.color}`}>
                        {cfg.icon}{cfg.label}
                      </div>
                    </div>

                    <div className="my-3">
                      <div className="flex justify-between text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-1">
                        <span>Progress</span><span>{progress}%</span>
                      </div>
                      <div className="h-1.5 bg-border rounded-full overflow-hidden">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Amount paid: <span className="text-foreground tabular-nums">₹{Number(b.amount).toLocaleString("en-IN")}</span></span>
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
      </section>
    </>
  );
};

export default HiredTeam;
