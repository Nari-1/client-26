import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { talentCategories, talents as staticTalents } from "@/data/site";
import { supabase } from "@/lib/supabase";

interface DBTalent {
  id: string;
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
  const [dbTalents, setDbTalents] = useState<DBTalent[]>([]);

  useEffect(() => {
    supabase.from("talent_profiles").select("*").eq("status", "approved")
      .then(({ data }) => setDbTalents(data ?? []));
  }, []);

  const filtered = active === "All" ? staticTalents : staticTalents.filter((t) => t.category === active);
  const filteredDb = active === "All" ? dbTalents : dbTalents.filter((t) => t.category === active);

  return (
    <>
      <PageHeader
        eyebrow="Talent Marketplace"
        title={<>Explore <span className="italic text-primary">Talent</span></>}
        description="Find the perfect influencer, celebrity, or creative professional for your next campaign."
      />

      {/* Categories */}
      <section className="container-editorial pb-12">
        <div className="flex flex-wrap gap-2 justify-center">
          {["All", ...talentCategories].map((c) => (
            <button key={c} onClick={() => setActive(c)}
              className={`px-5 py-3 text-[11px] uppercase tracking-[0.2em] border transition-colors duration-300 ${
                active === c
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}>
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="container-editorial pb-32">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {/* Static talents */}
          {filtered.map((t) => (
            <article key={t.id} className="bg-surface border border-border group flex flex-col">
              <div className="aspect-[4/5] overflow-hidden bg-background">
                <img src={t.image} alt={t.name} loading="lazy"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="text-[10px] uppercase tracking-[0.25em] text-primary mb-2">{t.category}</div>
                <h3 className="font-serif text-2xl mb-3">{t.name}</h3>
                <div className="grid grid-cols-2 gap-2 text-xs mb-4 border-y border-border py-3">
                  <div>
                    <div className="text-muted-foreground uppercase tracking-widest text-[9px] mb-1">Followers</div>
                    <div className="text-foreground tabular-nums">{t.followers}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground uppercase tracking-widest text-[9px] mb-1">Engagement</div>
                    <div className="text-primary tabular-nums">{t.engagement}</div>
                  </div>
                </div>
                <p className="text-muted-foreground text-sm font-light leading-relaxed mb-4 flex-1">{t.bio}</p>
                <div className="text-xs text-muted-foreground mb-1 uppercase tracking-widest">Previous Work</div>
                <div className="text-sm mb-5">{t.work}</div>
                <div className="text-primary font-serif text-xl mb-5">{t.price}</div>
                <div className="grid grid-cols-2 gap-2 mt-auto">
                  <button className="border border-border py-3 text-[11px] uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-colors">
                    View Profile
                  </button>
                  <Link to="/payment" className="bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors text-center">
                    Book Now
                  </Link>
                </div>
              </div>
            </article>
          ))}

          {/* DB approved influencers */}
          {filteredDb.map((t) => (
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
                {t.previous_work && (
                  <>
                    <div className="text-xs text-muted-foreground mb-1 uppercase tracking-widest">Previous Work</div>
                    <div className="text-sm mb-3">{t.previous_work}</div>
                  </>
                )}
                <div className="text-primary font-serif text-xl mb-5">
                  {t.request_quote ? "Request Quote" : t.pricing || "—"}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-auto">
                  <Link to={`/talent/${t.id}`}
                    className="border border-border py-3 text-[11px] uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-colors text-center">
                    View Profile
                  </Link>
                  <Link to="/payment"
                    className="bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors text-center">
                    Book Now
                  </Link>
                </div>
              </div>
            </article>
          ))}

        </div>
      </section>
    </>
  );
};

export default TalentPage;
