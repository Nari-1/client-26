import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

const CATEGORIES = [
  "Gaming Influencers", "Fashion Influencers", "Lifestyle Creators",
  "Celebrities", "Photographers", "Videographers", "Event Managers",
  "Beauty & Skincare", "Food & Travel", "Tech & Gadgets", "Fitness & Health",
];

const emptyForm = {
  name: "", phone: "", email: "", instagram_id: "",
  category: "", followers: "", engagement_rate: "",
  occupation: "", skills: "", experience: "",
  bio: "", previous_work: "", pricing: "",
  basic_rate: "", basic_desc: "",
  premium_rate: "", premium_desc: "",
  expert_rate: "", expert_desc: "",
  request_quote: false,
  image: null as File | null,
  work_image: null as File | null,
};

const ic = "w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none text-foreground placeholder:text-muted-foreground/50";
const lc = "text-[10px] uppercase tracking-[0.2em] text-muted-foreground block mb-2";

const InfluencerDashboard = () => {
  const { user, profile, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [talent, setTalent] = useState<any>(null);
  const [talentLoading, setTalentLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!loading && !user) navigate("/login/influencer");
    if (!loading && user && profile && profile.role !== "influencer") navigate("/client/dashboard");
  }, [user, profile, loading]);
  useEffect(() => {
    if (user) fetchTalent();
    else if (!loading) setTalentLoading(false);
  }, [user, loading]);

  const fetchTalent = async () => {
    const { data } = await supabase.from("talent_profiles").select("*").eq("user_id", user!.id).maybeSingle();
    setTalent(data ?? null);
    setTalentLoading(false);
  };

  const openForm = () => {
    setForm(talent ? {
      name: talent.name ?? "", phone: talent.phone ?? "", email: talent.email ?? "",
      instagram_id: talent.instagram_id ?? "", category: talent.category ?? "",
      followers: talent.followers ?? "", engagement_rate: talent.engagement_rate ?? "",
      occupation: talent.occupation ?? "", skills: talent.skills ?? "",
      experience: talent.experience ?? "", bio: talent.bio ?? "",
      previous_work: talent.previous_work ?? "", pricing: talent.pricing ?? "",
      basic_rate: talent.basic_rate ?? "", basic_desc: talent.basic_desc ?? "",
      premium_rate: talent.premium_rate ?? "", premium_desc: talent.premium_desc ?? "",
      expert_rate: talent.expert_rate ?? "", expert_desc: talent.expert_desc ?? "",
      request_quote: talent.request_quote ?? false,
      image: null, work_image: null,
    } : emptyForm);
    setShowForm(true);
  };

  const deleteTalent = async () => {
    if (!user || !talent) return;
    if (!confirm("Are you sure you want to delete your profile?")) return;
    const { error } = await supabase.from("talent_profiles").delete().eq("user_id", user.id);
    if (error) toast.error("Delete failed: " + error.message);
    else { toast.success("Profile deleted."); setTalent(null); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value }));
  };

  const uploadImage = async (file: File, path: string) => {
    await supabase.storage.createBucket("talent-images", { public: true }).catch(() => {});
    const { error } = await supabase.storage.from("talent-images").upload(path, file, { upsert: true });
    if (error) throw new Error(error.message);
    return supabase.storage.from("talent-images").getPublicUrl(path).data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);

    try {
      let imageUrl = talent?.image_url ?? "";
      let workImageUrl = talent?.work_image_url ?? "";

      if (form.image) imageUrl = await uploadImage(form.image, `${user.id}-profile.${form.image.name.split(".").pop()}`);
      if (form.work_image) workImageUrl = await uploadImage(form.work_image, `${user.id}-work.${form.work_image.name.split(".").pop()}`);

      const payload = {
        user_id: user.id,
        name: form.name, phone: form.phone, email: form.email,
        instagram_id: form.instagram_id, category: form.category,
        followers: form.followers, engagement_rate: form.engagement_rate,
        occupation: form.occupation, skills: form.skills, experience: form.experience,
        bio: form.bio, previous_work: form.previous_work, pricing: form.pricing,
        basic_rate: form.basic_rate, basic_desc: form.basic_desc,
        premium_rate: form.premium_rate, premium_desc: form.premium_desc,
        expert_rate: form.expert_rate, expert_desc: form.expert_desc,
        request_quote: form.request_quote,
        image_url: imageUrl, work_image_url: workImageUrl,
        status: "pending",
      };

      const { error } = talent
        ? await supabase.from("talent_profiles").upsert({ ...payload, id: talent.id }, { onConflict: "user_id" })
        : await supabase.from("talent_profiles").insert(payload);

      if (error) throw new Error(error.message);

      toast.success(talent ? "Profile updated! Awaiting re-approval." : "Profile submitted! Awaiting admin approval.");
      await fetchTalent();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err.message);
    }
    setSubmitting(false);
  };

  if (loading || talentLoading) {
    return (
      <section className="container-editorial pt-16">
        <div className="text-muted-foreground text-sm">Loading...</div>
      </section>
    );
  }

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

      {/* Quick links */}
      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mb-12">
        <Link
          to="/talent"
          className="group border border-border bg-surface p-8 hover:border-primary transition-colors duration-300"
        >
          <div className="text-primary text-2xl font-serif mb-3">01</div>
          <h2 className="font-serif text-xl mb-2 group-hover:text-primary transition-colors">Explore Talent</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">Browse other influencers and creative professionals on the platform.</p>
          <div className="mt-4 text-[11px] uppercase tracking-[0.2em] text-primary">Browse Talent →</div>
        </Link>
        <Link
          to="/services"
          className="group border border-border bg-surface p-8 hover:border-primary transition-colors duration-300"
        >
          <div className="text-primary text-2xl font-serif mb-3">02</div>
          <h2 className="font-serif text-xl mb-2 group-hover:text-primary transition-colors">View Services</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">Explore the services offered by GoldenMax Media.</p>
          <div className="mt-4 text-[11px] uppercase tracking-[0.2em] text-primary">View Services →</div>
        </Link>
      </div>

      {/* No profile yet */}
      {!talent && !showForm && (
        <div className="max-w-xl">
          <p className="text-muted-foreground mb-8 leading-relaxed">
            You haven't submitted your talent profile yet. Complete your profile to get listed and start receiving brand deals.
          </p>
          <button onClick={openForm}
            className="bg-primary text-primary-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors">
            Create Talent Profile
          </button>
        </div>
      )}

      {/* Profile status card */}
      {talent && !showForm && (
        <div className={`border p-6 mb-10 max-w-3xl ${
          talent.status === "approved" ? "border-green-500/30 bg-green-500/5"
          : talent.status === "rejected" ? "border-red-500/30 bg-red-500/5"
          : "border-yellow-500/30 bg-yellow-500/5"
        }`}>
          {/* Status header */}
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
            <div className="flex gap-3">
              <button onClick={openForm}
                className="px-6 py-3 text-[11px] uppercase tracking-[0.2em] border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors">
                Edit
              </button>
              <button onClick={deleteTalent}
                className="px-6 py-3 text-[11px] uppercase tracking-[0.2em] border border-red-400 text-red-400 hover:bg-red-400/10 transition-colors">
                Delete
              </button>
            </div>
          </div>

          {/* Profile preview — all filled fields */}
          <div className="grid md:grid-cols-3 gap-6 border-t border-border pt-6">
            {talent.image_url && (
              <div className="md:col-span-1">
                <img src={talent.image_url} alt={talent.name} className="w-full aspect-square object-cover border border-border" />
              </div>
            )}
            <div className={`${talent.image_url ? "md:col-span-2" : "md:col-span-3"} grid grid-cols-2 gap-4 text-sm`}>
              {[
                ["Name", talent.name],
                ["Category", talent.category],
                ["Followers", talent.followers],
                ["Engagement Rate", talent.engagement_rate],
                ["Instagram", talent.instagram_id],
                ["Occupation", talent.occupation],
                ["Skills", talent.skills],
                ["Experience", talent.experience],
                ["Phone", talent.phone],
                ["Email", talent.email],
                ["Pricing", talent.request_quote ? "Request Quote" : talent.pricing],
                ["Basic Rate", talent.basic_rate],
                ["Premium Rate", talent.premium_rate],
                ["Expert Rate", talent.expert_rate],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label as string}>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{label}</div>
                  <div className="text-foreground">{value}</div>
                </div>
              ))}
            </div>
            {talent.bio && (
              <div className="md:col-span-3">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Short Bio</div>
                <div className="text-foreground">{talent.bio}</div>
              </div>
            )}
            {talent.previous_work && (
              <div className="md:col-span-3">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Previous Work</div>
                <div className="text-foreground">{talent.previous_work}</div>
              </div>
            )}
            {talent.work_image_url && (
              <div className="md:col-span-3">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Work Preview</div>
                <img src={talent.work_image_url} alt="work preview" className="max-w-xs border border-border" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="max-w-2xl">
          <div className="text-[11px] uppercase tracking-[0.3em] text-primary mb-8">
            {talent ? "Update Your Profile" : "Create Your Talent Profile"}
          </div>
          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Profile photo */}
            <div>
              <label className={lc}>Profile Photo {talent && "(leave empty to keep current)"}</label>
              {talent?.image_url && <img src={talent.image_url} alt="current" className="w-20 h-20 object-cover border border-border mb-3" />}
              <input type="file" accept="image/*" required={!talent}
                onChange={(e) => setForm((f) => ({ ...f, image: e.target.files?.[0] ?? null }))}
                className="w-full bg-transparent border border-border py-3 px-4 text-sm text-foreground file:mr-4 file:py-1 file:px-4 file:border-0 file:bg-primary file:text-primary-foreground file:text-xs file:uppercase file:tracking-widest" />
            </div>

            {/* Name */}
            <div>
              <label className={lc}>Full Name</label>
              <input required name="name" placeholder="Your full name" value={form.name} onChange={handleChange} className={ic} />
            </div>

            {/* Category */}
            <div>
              <label className={lc}>Category</label>
              <select required name="category" value={form.category} onChange={handleChange}
                className="w-full bg-background border-b border-border py-4 focus:border-primary outline-none text-foreground">
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Followers & Engagement */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={lc}>Followers</label>
                <input required name="followers" placeholder="e.g. 1.2M" value={form.followers} onChange={handleChange} className={ic} />
              </div>
              <div>
                <label className={lc}>Engagement Rate</label>
                <input required name="engagement_rate" placeholder="e.g. 8.4%" value={form.engagement_rate} onChange={handleChange} className={ic} />
              </div>
            </div>

            {/* Short Bio */}
            <div>
              <label className={lc}>Short Bio</label>
              <textarea required name="bio" rows={3} placeholder="A short bio about yourself for brands..."
                value={form.bio} onChange={handleChange}
                className="w-full bg-transparent border border-border p-4 focus:border-primary outline-none text-foreground resize-none placeholder:text-muted-foreground/50" />
            </div>

            {/* Previous Work */}
            <div>
              <label className={lc}>Previous Work</label>
              <input required name="previous_work" placeholder="e.g. Nike, Myntra, Boat campaigns"
                value={form.previous_work} onChange={handleChange} className={ic} />
            </div>

            {/* Work Preview Image */}
            <div>
              <label className={lc}>Previous Work Preview Image {talent?.work_image_url && "(leave empty to keep current)"}</label>
              {talent?.work_image_url && <img src={talent.work_image_url} alt="work" className="w-32 h-20 object-cover border border-border mb-3" />}
              <input type="file" accept="image/*"
                onChange={(e) => setForm((f) => ({ ...f, work_image: e.target.files?.[0] ?? null }))}
                className="w-full bg-transparent border border-border py-3 px-4 text-sm text-foreground file:mr-4 file:py-1 file:px-4 file:border-0 file:bg-primary file:text-primary-foreground file:text-xs file:uppercase file:tracking-widest" />
            </div>

            {/* Pricing */}
            <div>
              <label className={lc}>Pricing (General)</label>
              <input name="pricing" placeholder="e.g. ₹50,000 / campaign"
                value={form.pricing} onChange={handleChange}
                disabled={form.request_quote}
                className={ic + (form.request_quote ? " opacity-40 cursor-not-allowed" : "")} />
              <label className="flex items-center gap-3 mt-3 cursor-pointer">
                <input type="checkbox" name="request_quote" checked={form.request_quote}
                  onChange={handleChange} className="accent-primary w-4 h-4" />
                <span className="text-xs text-muted-foreground uppercase tracking-[0.2em]">Request Quote (hide fixed price)</span>
              </label>
            </div>

            {/* Pricing Tiers */}
            {!form.request_quote && (
              <div className="space-y-6">
                <div className="text-[11px] uppercase tracking-[0.3em] text-primary">Rate Packages</div>
                {[
                  { tier: "Basic", rateKey: "basic_rate", descKey: "basic_desc", placeholder: "e.g. ₹15,000" },
                  { tier: "Premium", rateKey: "premium_rate", descKey: "premium_desc", placeholder: "e.g. ₹35,000" },
                  { tier: "Expert", rateKey: "expert_rate", descKey: "expert_desc", placeholder: "e.g. ₹75,000" },
                ].map((pkg) => (
                  <div key={pkg.tier} className="border border-border p-5 space-y-4">
                    <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{pkg.tier} Package</div>
                    <div>
                      <label className={lc}>Rate</label>
                      <input name={pkg.rateKey} placeholder={pkg.placeholder}
                        value={(form as any)[pkg.rateKey]} onChange={handleChange} className={ic} />
                    </div>
                    <div>
                      <label className={lc}>Description</label>
                      <input name={pkg.descKey} placeholder="What's included in this package..."
                        value={(form as any)[pkg.descKey]} onChange={handleChange} className={ic} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Contact fields */}
            {[
              { label: "Instagram ID", name: "instagram_id", placeholder: "@yourhandle" },
              { label: "Occupation", name: "occupation", placeholder: "e.g. Content Creator, Photographer" },
              { label: "Skills / Niche", name: "skills", placeholder: "e.g. Fashion, Gaming, Lifestyle" },
              { label: "Experience", name: "experience", placeholder: "e.g. 3 years" },
              { label: "Phone Number", name: "phone", placeholder: "+91 98765 43210" },
              { label: "Email Address", name: "email", placeholder: "you@example.com" },
            ].map((field) => (
              <div key={field.name}>
                <label className={lc}>{field.label}</label>
                <input required name={field.name} placeholder={field.placeholder}
                  value={(form as any)[field.name]} onChange={handleChange} className={ic} />
              </div>
            ))}

            <div className="flex gap-4 pt-2">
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
