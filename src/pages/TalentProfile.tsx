import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";

const TalentProfile = () => {
  const { id } = useParams();
  const [talent, setTalent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("talent_profiles").select("*").eq("id", id).single()
      .then(({ data }) => { setTalent(data); setLoading(false); });
  }, [id]);

  if (loading) return (
    <section className="container-editorial pt-16">
      <div className="text-muted-foreground text-sm">Loading...</div>
    </section>
  );

  if (!talent) return (
    <section className="container-editorial pt-16">
      <div className="text-muted-foreground">Profile not found.</div>
    </section>
  );

  const lc = "text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1";

  const rates = [
    { tier: "Basic", rate: talent.basic_rate, desc: talent.basic_desc, color: "border-border" },
    { tier: "Premium", rate: talent.premium_rate, desc: talent.premium_desc, color: "border-primary" },
    { tier: "Expert", rate: talent.expert_rate, desc: talent.expert_desc, color: "border-yellow-400" },
  ].filter((r) => r.rate);

  return (
    <section className="container-editorial pt-16 pb-32">
      {/* Back */}
      <Link to="/talent" className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors mb-10 inline-block">
        ← Back to Talent
      </Link>

      <div className="grid md:grid-cols-12 gap-12">
        {/* Left — Photo & quick stats */}
        <div className="md:col-span-4">
          {talent.image_url ? (
            <img src={talent.image_url} alt={talent.name}
              className="w-full aspect-[3/4] object-cover border border-border mb-6" />
          ) : (
            <div className="w-full aspect-[3/4] bg-surface border border-border flex items-center justify-center text-muted-foreground mb-6">
              No Photo
            </div>
          )}

          {/* Stats */}
          <div className="border border-border divide-y divide-border">
            {[
              ["Followers", talent.followers],
              ["Engagement Rate", talent.engagement_rate],
              ["Category", talent.category],
              ["Occupation", talent.occupation],
              ["Skills", talent.skills],
              ["Experience", talent.experience],
              ["Instagram", talent.instagram_id],
            ].filter(([, v]) => v).map(([label, value]) => (
              <div key={label as string} className="px-5 py-4">
                <div className={lc}>{label}</div>
                <div className="text-foreground text-sm">{value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Details */}
        <div className="md:col-span-8">
          <div className="eyebrow mb-3">{talent.category}</div>
          <h1 className="headline-serif text-5xl mb-6">{talent.name}</h1>

          {/* Bio */}
          <p className="text-foreground/80 text-lg leading-relaxed mb-10">{talent.bio}</p>

          {/* Previous Work */}
          {(talent.previous_work || talent.work_image_url) && (
            <div className="mb-10">
              <div className="text-[11px] uppercase tracking-[0.3em] text-primary mb-4">Previous Work</div>
              <p className="text-muted-foreground mb-4">{talent.previous_work}</p>
              {talent.work_image_url && (
                <img src={talent.work_image_url} alt="work preview"
                  className="w-full max-w-md border border-border" />
              )}
            </div>
          )}

          {/* Pricing Tiers */}
          <div className="mb-10">
            <div className="text-[11px] uppercase tracking-[0.3em] text-primary mb-6">Rates & Packages</div>
            {rates.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-4">
                {rates.map((r) => (
                  <div key={r.tier} className={`border ${r.color} bg-surface p-6`}>
                    <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2">{r.tier}</div>
                    <div className="font-serif text-2xl text-primary mb-3">{r.rate}</div>
                    {r.desc && <p className="text-muted-foreground text-sm leading-relaxed">{r.desc}</p>}
                    <Link to="/payment"
                      className="mt-4 block text-center border border-primary text-primary py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-primary hover:text-primary-foreground transition-colors">
                      Book {r.tier}
                    </Link>
                  </div>
                ))}
              </div>
            ) : talent.request_quote ? (
              <div className="border border-border bg-surface p-6 max-w-sm">
                <div className="font-serif text-2xl text-primary mb-2">Request Quote</div>
                <p className="text-muted-foreground text-sm mb-4">Pricing available on request.</p>
                <Link to="/contact"
                  className="block text-center bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors">
                  Request Quote
                </Link>
              </div>
            ) : talent.pricing ? (
              <div className="border border-border bg-surface p-6 max-w-sm">
                <div className="font-serif text-2xl text-primary mb-4">{talent.pricing}</div>
                <Link to="/payment"
                  className="block text-center bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors">
                  Book Now
                </Link>
              </div>
            ) : null}
          </div>

          {/* Contact info */}
          <div className="border-t border-border pt-8">
            <div className="text-[11px] uppercase tracking-[0.3em] text-primary mb-4">Contact</div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {talent.email && (
                <div>
                  <div className={lc}>Email</div>
                  <div className="text-foreground">{talent.email}</div>
                </div>
              )}
              {talent.phone && (
                <div>
                  <div className={lc}>Phone</div>
                  <div className="text-foreground">{talent.phone}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TalentProfile;
