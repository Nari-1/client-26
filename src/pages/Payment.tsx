import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { paymentLog } from "../log/paymentLog";
import { supabase } from "@/lib/supabase";


const PaymentPage = () => {

  const [method, setMethod] = useState("upi");
  const { user, profile, loading: authLoading, isSubscriptionActive } = useAuth();
  const navigate = useNavigate();
  const [talent, setTalent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { talentId } = useParams();
  const basePrice = talent?.basic_rate || 0;
const gst = Math.round(basePrice * 0.18);
const total = basePrice + gst;
  

  const isInfluencer = profile?.role === "influencer";
  useEffect(() => {
  if (!talentId) return;

  const fetchTalent = async () => {
    const { data, error } = await supabase
      .from("talent_profiles")
      .select("*")
      .eq("id", talentId)
      .single();

    if (error) {
      console.error("Talent fetch error:", error.message);
      return;
    }

    setTalent(data);
    setLoading(false);
  };

  fetchTalent();
}, [talentId]);

  useEffect(() => {
    paymentLog.debug("PaymentPage guard", { authLoading, userId: user?.id, isSubscriptionActive, isInfluencer });
    if (authLoading) return;
    if (!user) { paymentLog.warn("PaymentPage: no user — redirecting to login"); navigate("/login/client", { replace: true }); return; }
    if (!isSubscriptionActive && !isInfluencer) { paymentLog.warn("PaymentPage: not subscribed — redirecting to subscription"); navigate("/subscription", { replace: true }); return; }
    paymentLog.info("PaymentPage: access granted", { userId: user.id });
  }, [authLoading, user, isSubscriptionActive, isInfluencer, navigate]);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    paymentLog.info("handlePay: submitted", { userId: user?.id, isSubscriptionActive });

    if (!user) {
      toast.error("Please login to complete your booking.");
      navigate("/login/client");
      return;
    }

    if (!isSubscriptionActive && !isInfluencer) {
      toast.error("Please subscribe to book talent.");
      navigate("/subscription");
      return;
    }

    // TODO: replace these placeholders with real values from the selected talent.
    // If you navigate to /payment from a talent card, you should pass talent_user_id
    // (or talent_profile_id) via route state or URL params.
    const clientUserId = user.id;

    const talentUserId = talentId;

    if (!talentUserId) {
      toast.error("Select a talent before checkout.");
      return;
    }

    const { error } = await supabase.from("booking_requets").insert({
      client_user_id: clientUserId,
      talent_user_id: talent.user_id,
      status: "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    if (error) {
      paymentLog.error("handlePay: booking_requets insert failed", error.message);
      toast.error("Booking failed: " + error.message);
      return;
    }

    paymentLog.info("handlePay: booking request created (pending)");
    toast.success("Booking request sent! Status: pending.");
    navigate("/client/dashboard");
  };



  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title={<>Secure <span className="italic text-primary">Checkout</span></>}
        description="Complete your booking securely with our trusted payment system."
      />

      {(authLoading || !user || (!isSubscriptionActive && !isInfluencer)) ? null : (
        <section className="container-editorial pb-32">
        <form onSubmit={handlePay} className="grid md:grid-cols-12 gap-10">
          {/* Order Summary */}
          <aside className="md:col-span-5 bg-surface border border-border p-8 h-fit">
            <div className="eyebrow mb-6">Order Summary</div>
            <div className="space-y-5 text-sm">
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">Service</span>
                <span>Influencer Campaign</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">Influencer</span>
                <span>{talent?.name || "Talent"}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">Package</span>
                <span>Premium · 3 Reels + Story Set</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">₹{basePrice}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">GST (18%)</span>
                <span className="tabular-nums">₹{gst}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="font-serif text-xl">Total</span>
                <span className="font-serif text-2xl text-primary tabular-nums"> ₹{total}</span>
              </div>
            </div>
          </aside>

          {/* Payment */}
          <div className="md:col-span-7 space-y-8">
            <div>
              <div className="eyebrow mb-6">Payment Method</div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "upi", label: "UPI" },
                  { id: "card", label: "Card" },
                  { id: "netbanking", label: "Net Banking" },
                ].map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => setMethod(m.id)}
                    className={`py-4 text-xs uppercase tracking-[0.2em] border transition-colors ${
                      method === m.id
                        ? "border-primary text-primary bg-primary/5"
                        : "border-border text-muted-foreground hover:border-foreground"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {method === "upi" && (
              <div>
                <label className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
                  UPI ID
                </label>
                <input
                  className="w-full bg-surface border border-border px-4 py-4 text-foreground focus:border-primary outline-none"
                  placeholder="yourname@bank"
                />
              </div>
            )}

            {method === "card" && (
              <div className="space-y-4">
                <input
                  className="w-full bg-surface border border-border px-4 py-4 focus:border-primary outline-none"
                  placeholder="Card number"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    className="bg-surface border border-border px-4 py-4 focus:border-primary outline-none"
                    placeholder="MM / YY"
                  />
                  <input
                    className="bg-surface border border-border px-4 py-4 focus:border-primary outline-none"
                    placeholder="CVC"
                  />
                </div>
              </div>
            )}

            {method === "netbanking" && (
              <select className="w-full bg-surface border border-border px-4 py-4 focus:border-primary outline-none">
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>State Bank of India</option>
                <option>Axis Bank</option>
              </select>
            )}

            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <Lock className="size-3 text-primary" /> All transactions are secure and encrypted.
            </p>

            <button
              type="submit"
              className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors"
            >
              Pay Now
            </button>
          </div>
        </form>
        </section>
      )}
    </>
  );
};

export default PaymentPage;
