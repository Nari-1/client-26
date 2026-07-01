import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { paymentLog } from "../log/paymentLog";
import { supabase } from "@/lib/supabase";

const loadRazorpay = (): Promise<boolean> =>
  new Promise((resolve) => {
    if ((window as any).Razorpay) { resolve(true); return; }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID as string;

const PaymentPage = () => {
  const [processing, setProcessing] = useState(false);
  const { user, profile, loading: authLoading, isSubscriptionActive } = useAuth();
  const navigate = useNavigate();
  const [talent, setTalent] = useState<any>(null);
  const [hasClientDetails, setHasClientDetails] = useState<boolean | null>(null);
  const { talentId } = useParams();
  const [searchParams] = useSearchParams();

  const tierParam = searchParams.get("tier") ?? "Basic";
  const rateParam = searchParams.get("rate") ?? "";

  // Parse rate from URL param first, fallback to talent.basic_rate
  const rawRate = rateParam || talent?.basic_rate || "0";
  const basePrice = parseFloat(String(rawRate).replace(/[^0-9.]/g, "")) || 0;
  const gst = Math.round(basePrice * 0.18);
  const total = basePrice + gst;
  const totalPaise = Math.round(total * 100);

  const isInfluencer = profile?.role === "influencer";

  useEffect(() => {
    if (!talentId) return;
    supabase.from("talent_profiles").select("*").eq("id", talentId).single()
      .then(({ data, error }) => {
        if (error) { paymentLog.error("Talent fetch error", error.message); return; }
        setTalent(data);
      });
  }, [talentId]);

  // Check client details
  useEffect(() => {
    if (!user) return;
    supabase.from("client_profiles").select("company_name").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => setHasClientDetails(Boolean(data?.company_name?.trim())));
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login/client", { replace: true }); return; }
    if (!isSubscriptionActive && !isInfluencer) { navigate("/subscription", { replace: true }); return; }
  }, [authLoading, user, isSubscriptionActive, isInfluencer, navigate]);

  const handlePay = async () => {
    if (!user) { toast.error("Please login to complete your booking."); navigate("/login/client"); return; }
    if (!isSubscriptionActive && !isInfluencer) { toast.error("Please subscribe to book talent."); navigate("/subscription"); return; }
    if (!talentId || !talent) { toast.error("Select a talent before checkout."); return; }

    // Require client details before payment
    if (!hasClientDetails) {
      toast.info("Please complete your client details first.");
      navigate("/client/details");
      return;
    }

    setProcessing(true);
    const loaded = await loadRazorpay();
    if (!loaded) {
      toast.error("Failed to load payment gateway. Check your internet connection.");
      setProcessing(false);
      return;
    }

    const options = {
      key: RAZORPAY_KEY,
      amount: totalPaise,
      currency: "INR",
      name: "GoldenMax Media",
      description: `${tierParam} Package — ${talent.name}`,
      image: `${window.location.origin}/src/assets/founder.jpg`,
      prefill: {
        email: profile?.email ?? user.email ?? "",
        name: profile?.name ?? "",
      },
      theme: { color: "#c9a84c" },
      handler: async (response: any) => {
        paymentLog.info("Razorpay: payment success", { payment_id: response.razorpay_payment_id, userId: user.id });

        const talentRefId = talent.user_id || talent.id;

        // Store transaction (best-effort)
        const { error: txnError } = await supabase.from("store_txn").insert({
          client_user_id: user.id,
          talent_user_id: talentRefId,
          talent_profile_id: talent.id,
          talent_name: talent.name,
          amount: total,
          tier: tierParam,
          razorpay_payment_id: response.razorpay_payment_id,
          status: "paid",
          created_at: new Date().toISOString(),
        });
        if (txnError) paymentLog.error("store_txn insert failed (non-blocking)", txnError.message);

        // Create booking
        const { error: bookingError } = await supabase.from("booking_requets").insert({
          client_user_id: user.id,
          talent_user_id: talentRefId,
          status: "pending",
          tier: tierParam,
          razorpay_payment_id: response.razorpay_payment_id,
          amount: total,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

        if (bookingError) {
          paymentLog.error("booking insert failed", bookingError.message);
          console.error("Booking error:", bookingError);
          toast.error(`Booking failed: ${bookingError.message}`);
          setProcessing(false);
          return;
        }

        toast.success("Booking confirmed! Redirecting to your hired team.");
        setProcessing(false);
        navigate("/client/hired");
      },
      modal: {
        ondismiss: () => {
          paymentLog.warn("Razorpay: modal dismissed");
          toast.info("Payment cancelled.");
          setProcessing(false);
        },
      },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.on("payment.failed", (response: any) => {
      paymentLog.error("Razorpay: payment failed", response.error);
      toast.error("Payment failed: " + response.error.description);
      setProcessing(false);
      navigate(`/payment/${talentId}?tier=${encodeURIComponent(tierParam)}&rate=${encodeURIComponent(rateParam)}`);
    });
    rzp.open();
  };

  if (authLoading || !user || (!isSubscriptionActive && !isInfluencer) || hasClientDetails === null) return null;

  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title={<>Secure <span className="italic text-primary">Checkout</span></>}
        description="Complete your booking securely via Razorpay."
      />

      <section className="container-editorial pb-32">
        <div className="grid md:grid-cols-12 gap-10">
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
                <span>{tierParam}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">₹{basePrice.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">GST (18%)</span>
                <span className="tabular-nums">₹{gst.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="font-serif text-xl">Total</span>
                <span className="font-serif text-2xl text-primary tabular-nums">₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </aside>

          <div className="md:col-span-7 flex flex-col justify-center gap-6">
            <div>
              <div className="eyebrow mb-3">Secure Payment via Razorpay</div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Pay securely using UPI, Credit/Debit Card, Net Banking, or Wallets.
                Your booking is confirmed instantly after payment.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <img src="https://razorpay.com/favicon.ico" className="size-4" alt="razorpay" />
              Powered by Razorpay — 100% secure & encrypted
            </div>

            <button
              onClick={handlePay}
              disabled={processing || !talent}
              className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50"
            >
              {processing ? "Opening Payment..." : `Pay ₹${total.toLocaleString("en-IN")} & Book`}
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default PaymentPage;
