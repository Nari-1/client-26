import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const PaymentPage = () => {
  const [method, setMethod] = useState("upi");
  const { user } = useAuth();
  const navigate = useNavigate();

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to complete your booking.");
      navigate("/login/client");
      return;
    }
    toast.success("Booking confirmed (demo). Our team will reach out shortly.");
  };

  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title={<>Secure <span className="italic text-primary">Checkout</span></>}
        description="Complete your booking securely with our trusted payment system."
      />

      {!user ? (
        <section className="container-editorial pb-32 text-center">
          <p className="text-muted-foreground mb-6 text-lg">You need to be logged in to complete a booking.</p>
          <div className="flex gap-4 justify-center">
            <button onClick={() => navigate("/login/client")}
              className="bg-primary text-primary-foreground px-10 py-4 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors">
              Login as Client
            </button>
            <button onClick={() => navigate("/login/influencer")}
              className="border border-border text-muted-foreground px-10 py-4 text-xs uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-colors">
              Login as Influencer
            </button>
          </div>
        </section>
      ) : (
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
                <span>Ishita Rao</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">Package</span>
                <span>Premium · 3 Reels + Story Set</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">₹1,20,000</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">GST (18%)</span>
                <span className="tabular-nums">₹21,600</span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="font-serif text-xl">Total</span>
                <span className="font-serif text-2xl text-primary tabular-nums">₹1,41,600</span>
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
