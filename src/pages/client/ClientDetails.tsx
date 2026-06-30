import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Check } from "lucide-react";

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

const emptyForm = {
  company_name: "",
  contact_person: "",
  email: "",
  phone: "",
  website: "",
  address: "",
  city: "",
  state: "",
  country: "",
  postal_code: "",
  industry: "",
  description: "",
};

const ic =
  "w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none text-foreground placeholder:text-muted-foreground/50";
const lc = "text-[10px] uppercase tracking-[0.2em] text-muted-foreground block mb-2";

const ClientDetails = () => {
  const navigate = useNavigate();
  const { user, profile, loading, refreshProfile } = useAuth();

  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [clientProfile, setClientProfile] = useState<ClientProfile | null>(null);
  const [form, setForm] = useState(emptyForm);

  const hasCompany = useMemo(() => {
    return Boolean(clientProfile?.company_name);
  }, [clientProfile]);

  useEffect(() => {
    if (!loading && !user) navigate("/login/client");
  }, [user, loading, navigate]);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setFetching(true);
      const { data, error } = await supabase
        .from("client_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        toast.error("Failed to load client details: " + error.message);
        setClientProfile(null);
        setForm(emptyForm);
        setFetching(false);
        return;
      }

      if (data) {
        setClientProfile(data as any);
        setForm({
          company_name: data.company_name ?? "",
          contact_person: data.contact_person ?? "",
          email: data.email ?? "",
          phone: data.phone ?? "",
          website: data.website ?? "",
          address: data.address ?? "",
          city: data.city ?? "",
          state: data.state ?? "",
          country: data.country ?? "",
          postal_code: data.postal_code ?? "",
          industry: data.industry ?? "",
          description: data.description ?? "",
        });
      } else {
        setClientProfile(null);
        setForm(emptyForm);
      }

      setFetching(false);
    };

    if (user) load();
  }, [user]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!form.company_name.trim()) {
      toast.error("Company name is required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        user_id: user.id,
        company_name: form.company_name,
        contact_person: form.contact_person || null,
        email: form.email || null,
        phone: form.phone || null,
        website: form.website || null,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        country: form.country || null,
        postal_code: form.postal_code || null,
        industry: form.industry || null,
        description: form.description || null,
        is_active: true,
        updated_at: new Date().toISOString(),
      };

      // Update-or-insert WITHOUT relying on ON CONFLICT.
      // Your `client_profiles` table has a FK to auth.users, and RLS may require
      // policies for SELECT/UPDATE/INSERT on `client_profiles`.
      const { data: existing, error: lookupError } = await supabase
        .from("client_profiles")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (lookupError) throw lookupError;

      if (existing) {
        const { error: updateError } = await supabase
          .from("client_profiles")
          .update(payload)
          .eq("user_id", user.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("client_profiles")
          .insert(payload);
        if (insertError) throw insertError;
      }



      toast.success("Client details saved.");
      await refreshProfile();
      navigate("/client/dashboard");
    } catch (err: any) {
      toast.error(err?.message ? "Save failed: " + err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (!user || loading || fetching) {
    return (
      <section className="container-editorial pt-16 pb-32">
        <div className="text-muted-foreground text-sm">Loading...</div>
      </section>
    );
  }

  // If details already completed, go straight to dashboard.
  if (hasCompany) {
    return (
      <section className="container-editorial pt-16 pb-32 text-center">
        <div className="inline-flex items-center justify-center gap-3 border border-border bg-surface p-8 rounded-md max-w-xl mx-auto">
          <Check className="size-6 text-green-400" />
          <div>
            <div className="font-serif text-2xl mb-1">Client details completed</div>
            <div className="text-muted-foreground text-sm">Redirecting to your dashboard...</div>
          </div>
        </div>
        {setTimeout(() => navigate("/client/dashboard"), 1200) && null}
      </section>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Client"
        title={
          <>
            Add your <span className="italic text-primary">details</span>
          </>
        }
        description="This helps us personalize your experience. No approval needed."
      />

      <section className="container-editorial pb-32">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <div className={lc}>Company name *</div>
              <input
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                placeholder="e.g. Acme Pvt Ltd"
                className={ic}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <div className={lc}>Contact person</div>
                <input
                  name="contact_person"
                  value={form.contact_person}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                  className={ic}
                />
              </div>
              <div>
                <div className={lc}>Phone</div>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className={ic}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <div className={lc}>Email</div>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  className={ic}
                />
              </div>
              <div>
                <div className={lc}>Website</div>
                <input
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="https://"
                  className={ic}
                />
              </div>
            </div>

            <div>
              <div className={lc}>Industry</div>
              <input
                name="industry"
                value={form.industry}
                onChange={handleChange}
                placeholder="e.g. Fashion, Food & Travel"
                className={ic}
              />
            </div>

            <div>
              <div className={lc}>Description</div>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Tell us what you want to achieve with influencer marketing..."
                className={
                  "w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none text-foreground placeholder:text-muted-foreground/50 resize-none"
                }
              />
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <div className={lc}>Address</div>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Street address"
                  className={ic}
                />
              </div>
              <div>
                <div className={lc}>Postal code</div>
                <input
                  name="postal_code"
                  value={form.postal_code}
                  onChange={handleChange}
                  placeholder="e.g. 400001"
                  className={ic}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <div className={lc}>City</div>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  className={ic}
                />
              </div>
              <div>
                <div className={lc}>State</div>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  className={ic}
                />
              </div>
              <div>
                <div className={lc}>Country</div>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="Country"
                  className={ic}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save details"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/client/dashboard")}
                className="px-8 border border-border text-muted-foreground text-xs uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-colors"
              >
                Skip
              </button>
            </div>

            {profile?.role !== "client" && (
              <p className="text-xs text-red-400">Invalid role.<p>Role: {profile?.role}</p></p>
            )}
          </form>
        </div>
      </section>
    </>
  );
};

export default ClientDetails;

