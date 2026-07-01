import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { Lock } from "lucide-react";
import { talentLog } from "../log/talentLog";

interface DBTalent {
  id: string;
  user_id: string;
  name: string;
  category: string;
  followers: string;
  engagement_rate: string;
  bio: string;
  previous_work: string;
  pricing: string;
  request_quote: boolean;
  image_url: string;
  work_image_url: string;
  skills: string;
  experience: string;
}

const TalentPage = () => {
  const [active, setActive] = useState<string>("All");
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [dbTalents, setDbTalents] = useState<DBTalent[]>([]);
  const { user, profile, loading: authLoading, isSubscriptionActive } = useAuth();
  const navigate = useNavigate();

  const isInfluencer = profile?.role === "influencer";
  const isClient = profile?.role === "client";
  const clientCanAccess = !authLoading && isSubscriptionActive && isClient;
  const influencerCanAccess = !authLoading && isSubscriptionActive && isInfluencer;

  useEffect(() => {
    supabase.from("talent_profiles").select("*").eq("status", "approved")
      .then(({ data }) => {
        setDbTalents(data ?? []);
        const unique = Array.from(new Set((data ?? []).map((t: any) => t.category).filter(Boolean)));
        setCategories(["All", ...unique]);
      });
  }, []);

  const filteredDb = active === "All" ? dbTalents : dbTalents.filter((t) => t.category === active);

  const handleViewProfile = (t: DBTalent) => {
    if (!user) { navigate("/login/client"); return; }
    const isOwn = isInfluencer && t.user_id === user.id;
    if (isInfluencer && !isOwn && !influencerCanAccess) {
      navigate(`/subscription?returnTo=${encodeURIComponent(`/talent/${t.id}`)}`);
      return;
    }
    if (!isInfluencer && !clientCanAccess) {
      navigate(`/subscription?returnTo=${encodeURIComponent(`/talent/${t.id}`)}`);
      return;
    }
    navigate(`/talent/${t.id}`);
  };

  const handleBookNow = (t: DBTalent) => {
    talentLog.info("handleBookNow clicked", { userId: user?.id, talentId: t.id });
    if (!user) { navigate("/login/client"); return; }
    if (!clientCanAccess) { navigate(`/subscription?returnTo=${encodeURIComponent(`/talent/${t.id}`)}`); return; }
    navigate(`/payment/${t.id}`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Talent Marketplace"
        title={<>Explore <span className="italic text-primary">Talent</span></>}
        description="Find the perfect influencer, celebrity, or creative professional for your next campaign."
      />

      {!authLoading && user && isClient && !isSubscriptionActive && (
        <section className="container-editorial pb-8">
          <div className="bg-yellow-500/5 border border-yellow-500/30 p-5 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Lock className="size-5 text-yellow-400 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">Subscribe to view full profiles and book talent.</p>
            </div>
            <button onClick={() => navigate("/subscription")}
              className="px-6 py-2 text-[11px] uppercase tracking-[0.2em] bg-primary text-primary-foreground hover:bg-white transition-colors">
              Subscribe — ₹1
            </button>
          </div>
        </section>
      )}

      <section className="container-editorial pb-12">
        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map((c) => (
            <button key={c} onClick={() => setActive(c)}
              className={`px-5 py-3 text-[11px] uppercase tracking-[0.2em] border transition-colors duration-300 ${
                active === c ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}>
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="container-editorial pb-32">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDb.map((t) => {
            const isOwn = isInfluencer && t.user_id === user?.id;
            return (
              <article key={t.id} className="bg-surface border border-border group flex flex-col">
                <div className="aspect-[4/5] overflow-hidden bg-background">
                  {t.image_url ? (
                    <img src={t.image_url} alt={t.name} loading="lazy"
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No Image</div>
                  )}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-primary mb-2">{t.category || t.skills}</div>
                  <h3 className="font-serif text-2xl mb-3">{t.name}</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs mb-4 border-y border-border py-3">
                    <div>
                      <div className="text-muted-foreground uppercase tracking-widest text-[9px] mb-1">Followers</div>
                      <div className="text-foreground tabular-nums">{t.followers || "—"}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground uppercase tracking-widest text-[9px] mb-1">Engagement</div>
                      <div className="text-primary tabular-nums">{t.engagement_rate || "—"}</div>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm font-light leading-relaxed mb-4 flex-1">{t.bio}</p>
                  <div className="text-primary font-serif text-xl mb-5">
                    {t.request_quote ? "Request Quote" : t.pricing || "—"}
                  </div>

                  {isInfluencer ? (
                    <button onClick={() => handleViewProfile(t)}
                      className="border border-primary text-primary py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-primary hover:text-primary-foreground transition-colors text-center flex items-center justify-center gap-1.5">
                      {!isOwn && !influencerCanAccess && <Lock className="size-3" />}
                      {isOwn ? "View My Profile" : "View Profile"}
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      <button onClick={() => handleViewProfile(t)}
                        className="border border-border py-3 text-[11px] uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-colors text-center flex items-center justify-center gap-1.5">
                        {!authLoading && !clientCanAccess && <Lock className="size-3" />}
                        View Profile
                      </button>
                      <button onClick={() => handleBookNow(t)}
                        className="bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors text-center flex items-center justify-center gap-1.5">
                        {!authLoading && !clientCanAccess && <Lock className="size-3" />}
                        Book Now
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
          {filteredDb.length === 0 && (
            <p className="text-muted-foreground text-sm col-span-full text-center py-16">No talent found in this category.</p>
          )}
        </div>
      </section>
    </>
  );
};

export default TalentPage;
