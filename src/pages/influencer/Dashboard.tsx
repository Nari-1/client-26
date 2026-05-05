import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

const emptyForm = {
  name: "", phone: "", email: "", instagram_id: "",
  service: "", occupation: "", skills: "", experience: "", amount: "", bio: "",
  image: null as File | null,
};

const ic = "w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none text-foreground placeholder:text-muted-foreground/50";
const lc = "text-[10px] uppercase tracking-[0.2em] text-muted-foreground block mb-2";

const fields = [
  { label: "Full Name", name: "name", placeholder: "Your full name" },
  { label: "Phone Number", name: "phone", placeholder: "+91 98765 43210" },
  { label: "Email Address", name: "email", placeholder: "you@example.com" },
  { label: "Instagram ID", name: "instagram_id", placeholder: "@yourhandle" },
  { label: "Service", name: "service", placeholder: "e.g. Brand Promotions, Reels, Events" },
  { label: "Occupation", name: "occupation", placeholder: "e.g. Content Creator, Photographer" },
  { label: "Skills / Niche", name: "skills", placeholder: "e.g. Fashion, Gaming, Lifestyle" },
  { label: "Experience", name: "experience", placeholder: "e.g. 3 years, worked with Nike, Myntra" },
  { label: "Campaign Rate", name: "amount", placeholder: "e.g. ₹50,000 / campaign" },
];

const InfluencerDashboard = () => {
  const { user, profile, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [talent, setTalent] = useState<any>(null);
  const [talentLoading, setTalentLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { if (!loading && !user) navigate("/login/influencer"); }, [user, loading]);
  useEffect(() => { if (user) fetchTalent(); }, [user]);

  const fetchTalent = async () => {
    const { data } = await supabase.from("talent_profiles").select("*").eq("user_id", user!.id).maybeSingle();
    setTalent(data ?? null);
    setTalentLoading(false);
  };

  const openForm = () => {
    if (talent) {
      setForm({ ...emptyForm, name: talent.name ?? "", phone: talent.phone ?? "", email: talent.email ?? "",
        instagram_id: talent.instagram_id ?? "", service: talent.service ?? "", occupation: talent.occupation ?? "",
        skills: talent.skills ?? "", experience: talent.experience ?? "", amount: talent.amount ?? "", bio: talent.bio ?? "" });
    }
    setShowForm(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);

    let imageUrl = talent?.image_url ?? "";
    if (form.image) {
      const ext = form.image.name.split(".").pop();
      const path = `${user.id}.${ext}`;

      // ensure bucket exists
      await supabase.storage.createBucket("talent-images", { public: true }).catch(() => {});

      const { error: uploadError } = await supabase.storage.from("talent-images").upload(path, form.image, { upsert: true });
      if (uploadError) { toast.error("Image upload failed: " + uploadError.message); setSubmitting(false); return; }
      const { data: urlData } = supabase.storage.from("talent-images").getPublicUrl(path);
      imageUrl = urlData.publicUrl;
    }

    const payload = { user_id: user.id, ...form, image: undefined, image_url: imageUrl, status: "pending" };
    delete (payload as any).image;

    const { error } = talent
      ? await supabase.from("talent_profiles").update(payload).eq("user_id", user.id)
      : await supabase.from("talent_profiles").insert(payload);

    if (error) { toast.error("Submission failed: " + error.message); }
    else {
      toast.success(talent ? "Profile updated! Awaiting re-approval." : "Profile submitted! Awaiting admin approval.");
      setShowForm(false);
      fetchTalent();
    }
    setSubmitting(false);
  };

  if (loading || talentLoading) return null;

  return (
    <section className="container-editorial pt-16 pb-32">
      {/* Header */}
      <div className="mb-10 flex items-center justify-between">
        <div>
          <div className="eyebrow mb-2">Influencer Dashboard</div>
          <h1 className="headline-serif text-4xl">Welcome, <span className="text-primary italic">{profile?.name}</span></h1>
        </div>
        <button onClick={async () => { await logout(); navigate("/login/influencer"); }}
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">
          Logout
        </button>
      </div>

      {/* No profile yet — landing */}
      {!talent && !showForm && (
        <div className="max-w-xl">
          <p className="text-muted-foreground mb-8 leading-relaxed">
            You haven't submitted your talent profile yet. Click below to get listed on the platform and start receiving brand deals.
          </p>
          <button onClick={openForm}
            className="bg-primary text-primary-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors">
            Explore Talent — Submit Profile
          </button>
        </div>
      )}

      {/* Profile exists — status card */}
      {talent && !showForm && (
        <div className={`border p-6 mb-10 max-w-2xl ${
          talent.status === "approved" ? "border-green-500/30 bg-green-500/5"
          : talent.status === "rejected" ? "border-red-500/30 bg-red-500/5"
          : "border-yellow-500/30 bg-yellow-500/5"
        }`}>
          <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
            <div>
              <div className={lc}>Profile Status</div>
              <div className={`text-xl font-serif uppercase tracking-widest ${
                talent.status === "approved" ? "text-green-400"
                : talent.status === "rejected" ? "text-red-400" : "text-yellow-400"
              }`}>{talent.status}</div>
              <p className="text-sm text-muted-foreground mt-1">
                {talent.status === "pending" && "Your profile is under review by the admin."}
                {talent.status === "approved" && "Your profile is live on the Talent page!"}
                {talent.status === "rejected" && "Your profile was rejected. Please update and resubmit."}
              </p>
            </div>
            {(talent.status === "approved" || talent.status === "rejected") && (
              <button onClick={openForm}
                className={`px-6 py-3 text-[11px] uppercase tracking-[0.2em] border transition-colors ${
                  talent.status === "approved"
                    ? "border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    : "border-red-400 text-red-400 hover:bg-red-400/10"
                }`}>
                {talent.status === "approved" ? "Edit Profile" : "Resubmit Profile"}
              </button>
            )}
          </div>

          {/* Profile preview */}
          <div className="grid md:grid-cols-2 gap-4 text-sm border-t border-border pt-6">
            {talent.image_url && (
              <div className="md:col-span-2">
                <img src={talent.image_url} alt={talent.name} className="w-24 h-24 object-cover border border-border" />
              </div>
            )}
            {[["Name", talent.name], ["Phone", talent.phone], ["Email", talent.email],
              ["Instagram", talent.instagram_id], ["Service", talent.service], ["Occupation", talent.occupation],
              ["Skills", talent.skills], ["Experience", talent.experience], ["Rate", talent.amount],
            ].map(([label, value]) => value && (
              <div key={label as string}>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{label}</div>
                <div className="text-foreground">{value}</div>
              </div>
            ))}
            {talent.bio && (
              <div className="md:col-span-2">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Bio</div>
                <div className="text-foreground">{talent.bio}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="max-w-2xl">
          <div className="text-[11px] uppercase tracking-[0.3em] text-primary mb-8">
            {talent ? "Update Your Profile" : "Submit Your Talent Profile"}
          </div>
          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className={lc}>Profile Photo {talent && "(leave empty to keep current)"}</label>
              {talent?.image_url && <img src={talent.image_url} alt="current" className="w-20 h-20 object-cover border border-border mb-3" />}
              <input type="file" accept="image/*" required={!talent}
                onChange={(e) => setForm((f) => ({ ...f, image: e.target.files?.[0] ?? null }))}
                className="w-full bg-transparent border border-border py-3 px-4 text-sm text-foreground file:mr-4 file:py-1 file:px-4 file:border-0 file:bg-primary file:text-primary-foreground file:text-xs file:uppercase file:tracking-widest" />
            </div>

            {fields.map((field) => (
              <div key={field.name}>
                <label className={lc}>{field.label}</label>
                <input required name={field.name} placeholder={field.placeholder}
                  value={(form as any)[field.name]} onChange={handleChange} className={ic} />
              </div>
            ))}

            <div>
              <label className={lc}>Bio</label>
              <textarea required name="bio" rows={4} placeholder="Tell brands about yourself..."
                value={form.bio} onChange={handleChange}
                className="w-full bg-transparent border border-border p-4 focus:border-primary outline-none text-foreground resize-none placeholder:text-muted-foreground/50" />
            </div>

            <div className="flex gap-4">
              <button type="submit" disabled={submitting}
                className="flex-1 bg-primary text-primary-foreground py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors disabled:opacity-50">
                {submitting ? "Submitting..." : talent ? "Update Profile" : "Submit Profile"}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="px-8 border border-border text-muted-foreground text-xs uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

export default InfluencerDashboard;
