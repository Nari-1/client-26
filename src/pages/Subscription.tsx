import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Lock, Check } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { subscriptionLog } from "../log/subscriptionLog";

const SubscriptionPage = () => {
  const [method, setMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);
  const { user, profile, refreshProfile, isSubscriptionActive } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    subscriptionLog.debug("SubscriptionPage render", { userId: user?.id, isSubscriptionActive });
    if (isSubscriptionActive) {
      subscriptionLog.info("SubscriptionPage: already subscribed — redirecting to talent");
      navigate("/talent", { replace: true });
    }
  }, [isSubscriptionActive, navigate]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to subscribe.");
      navigate("/login/client");
      return;
    }

    subscriptionLog.info("handleSubscribe: starting payment", { userId: user.id });
    setProcessing(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const now = new Date();
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 1);
    subscriptionLog.debug("handleSubscribe: inserting subscription", { userId: user.id, expiresAt: expiresAt.toISOString() });

    // Upsert into subscriptions table keyed by user_id
    const { error } = await supabase.from("subscriptions").upsert({
      user_id: user.id,
      status: "active",
      plan: "basic",
      started_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    }, { onConflict: "user_id" });

    if (error) {
      subscriptionLog.error("handleSubscribe: DB upsert failed", error.message);
      toast.error("Subscription failed: " + error.message);
      setProcessing(false);
      return;
    }

    subscriptionLog.info("handleSubscribe: subscription saved, refreshing profile");
    toast.success("Subscription activated! You now have full access.");
    await refreshProfile();
    subscriptionLog.info("handleSubscribe: done, navigating to talent");
    setProcessing(false);
    navigate("/talent");
  };

  if (!user) {
    return (
      <>
        <PageHeader
          eyebrow="Subscription"
          title={<>Unlock <span className="italic text-primary">Full Access</span></>}
          description="Subscribe to view all talent profiles and book campaigns."
        />
        <section className="container-editorial pb-32 text-center">
          <p className="text-muted-foreground mb-6 text-lg">Please login to subscribe.</p>
          <button onClick={() => navigate("/login/client")}
            className="bg-primary text-primary-foreground px-10 py-4 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors">
            Login as Client
          </button>
        </section>
      </>
    );
  }

  if (isSubscriptionActive) {
    return (
      <>
        <PageHeader
          eyebrow="Subscription"
          title={<>You're <span className="italic text-primary">Subscribed</span></>}
          description="You have full access to all talent profiles."
        />
        <section className="container-editorial pb-32 text-center">
          <div className="bg-green-500/10 border border-green-500/30 p-8 max-w-md mx-auto mb-8">
            <Check className="size-16 text-green-400 mx-auto mb-4" />
            <h3 className="font-serif text-2xl mb-2">Active Subscription</h3>
            <p className="text-muted-foreground">Your subscription is active and you have full access.</p>
          </div>
          <button onClick={() => navigate("/talent")}
            className="bg-primary text-primary-foreground px-10 py-4 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors">
            Browse Talent
          </button>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Subscription"
        title={<>Unlock <span className="italic text-primary">Full Access</span></>}
        description="Subscribe to view all talent profiles and book campaigns."
      />

      <section className="container-editorial pb-32">
        <div className="grid md:grid-cols-12 gap-10">
          {/* Plan Details */}
          <aside className="md:col-span-5 bg-surface border border-border p-8 h-fit">
            <div className="eyebrow mb-6">Basic Plan</div>
            <div className="font-serif text-5xl text-primary mb-2">₹1</div>
            <div className="text-muted-foreground text-sm mb-8">per month</div>

            <div className="space-y-4 mb-8">
              {[
                "View all talent profiles",
                "Access contact information",
                "Book unlimited campaigns",
                "Priority support",
                "Cancel anytime",
              ].map((feature) => (
                <div key={feature} className="flex items-start gap-3">
                  <Check className="size-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">₹1</span>
              </div>
              <div className="flex justify-between text-sm mb-4">
                <span className="text-muted-foreground">GST (18%)</span>
                <span className="tabular-nums">₹0.18</span>
              </div>
              <div className="flex justify-between pt-4 border-t border-border">
                <span className="font-serif text-xl">Total</span>
                <span className="font-serif text-2xl text-primary tabular-nums">₹1.18</span>
              </div>
            </div>
          </aside>

          {/* Payment Form */}
          <div className="md:col-span-7">
            <form onSubmit={handleSubscribe} className="space-y-8">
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
                    Pay to UPI ID
                  </label>
                  <div className="w-full bg-surface border border-primary px-4 py-4 text-primary font-mono text-sm select-all">
                    putinarendra37@oksbi
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Open any UPI app (GPay, PhonePe, Paytm) and pay ₹1 to the above UPI ID, then click Subscribe Now.
                  </p>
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
                disabled={processing}
                className="w-full bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50"
              >
                {processing ? "Processing..." : "Subscribe Now"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default SubscriptionPage;
