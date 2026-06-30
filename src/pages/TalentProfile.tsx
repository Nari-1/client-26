import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { talentLog } from "../log/talentLog";

const TalentProfile = () => {
  const { id } = useParams();
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [talent, setTalent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionChecked, setSubscriptionChecked] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);

  const isUuid = (value: string | undefined): boolean => {
    if (!value) return false;
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    );
  };

  const isInfluencer = profile?.role === "influencer";

  // Step 1: authorization guard
  // - Influencers can only view their OWN profile.
  // - Clients must have an active subscription (and not just be logged in).
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login/client", { replace: true });
      return;
    }

    // Influencer: allow only if the profile belongs to them.
    if (isInfluencer) {
      // If id is missing we can't verify ownership.
      if (!id) {
        setSubscriptionChecked(true);
        navigate("/influencer/dashboard", { replace: true });
        return;
      }

      talentLog.debug("TalentProfile: influencer ownership check", { userId: user.id, talentId: id });
      supabase
        .from("talent_profiles")
        .select("user_id")
        .eq("id", id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (error) {
            talentLog.error("TalentProfile: ownership check error", error.message);
            setSubscriptionChecked(true);
            navigate("/influencer/dashboard", { replace: true });
            return;
          }

          if (!data || data.user_id !== user.id) {
            talentLog.warn("TalentProfile: influencer denied (not owner)", { userId: user.id, talentOwner: data?.user_id });
            setSubscriptionChecked(true);
            navigate("/influencer/dashboard", { replace: true });
            return;
          }

          talentLog.info("TalentProfile: influencer owner — access granted");
          setAccessGranted(true);
          setSubscriptionChecked(true);
        });

      return;
    }

    // Client (or others): must have active subscription
    talentLog.debug("TalentProfile: checking subscription for userId", user.id);
    supabase
      .from("subscriptions")
      .select("user_id, status, expires_at")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          talentLog.error("TalentProfile: subscription check error", error.message);
          setSubscriptionChecked(true);
          navigate("/subscription", { replace: true });
          return;
        }
        if (!data) {
          talentLog.warn("TalentProfile: no subscription row found", { userId: user.id });
          setSubscriptionChecked(true);
          navigate("/subscription", { replace: true });
          return;
        }
        const today = new Date();
        const expiry = new Date(data.expires_at);
        talentLog.info("TalentProfile: subscription row found", { expires_at: data.expires_at, valid: today <= expiry });
        if (today > expiry) {
          talentLog.warn("TalentProfile: subscription expired");
          setSubscriptionChecked(true);
          navigate("/subscription", { replace: true });
          return;
        }
        talentLog.info("TalentProfile: access granted", { userId: user.id });
        setAccessGranted(true);
        setSubscriptionChecked(true);
      });
  }, [authLoading, user, isInfluencer, id, navigate]);

  // Step 2: only fetch talent data after access is confirmed
  useEffect(() => {
    if (!accessGranted || !id) return;

    talentLog.debug("TalentProfile: fetching talent data", { id, isUuid: isUuid(id) });

    const query = isUuid(id)
      ? supabase
          .from("talent_profiles")
          .select("*")
          .eq("id", id)
          .maybeSingle()
      : Promise.resolve({ data: null as any, error: null as any });

    query.then(({ data, error }) => {

      if (error) talentLog.error("TalentProfile: fetch error", error.message);
      else talentLog.info("TalentProfile: talent loaded", { name: data?.name, found: !!data });
      setTalent(data ?? null);
      setLoading(false);
    });
  }, [accessGranted, id]);

  // Wait for auth and subscription check before rendering anything
  if (authLoading || !subscriptionChecked) return null;
  if (!user || !accessGranted) return null;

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

                    <button
                      type="button"
                      onClick={() => navigate(`/payment/${talent.id}`)}

                      className="mt-4 block w-full text-center border border-primary text-primary py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      Book {r.tier}
                    </button>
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
                <button
                  type="button"
                onClick={() => navigate(`/payment/${talent.id}`)}
                  className="block w-full text-center bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors"
                >
                  Book Now
                </button>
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
