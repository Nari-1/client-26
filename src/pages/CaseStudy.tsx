import { useParams, Link } from "react-router-dom";
import { projects } from "@/data/site";

const CaseStudyPage = () => {
  const { id } = useParams();
  const project = projects.find((p) => p.id === id) ?? projects[0];

  const stats = [
    { label: "Total Reach", value: "4.2M+" },
    { label: "Engagement", value: "11.8%" },
    { label: "Views", value: "8.6M" },
    { label: "ROI", value: "6.4x" },
  ];

  return (
    <>
      {/* Hero */}
      <section className="container-editorial pt-16 pb-12">
        <Link to="/portfolio" className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary">
          ← Back to Portfolio
        </Link>
        <div className="mt-8 grid md:grid-cols-12 gap-8 items-end">
          <div className="md:col-span-8">
            <div className="eyebrow mb-4">{project.category} · {project.type}</div>
            <h1 className="headline-serif text-5xl md:text-7xl mb-4">{project.title}</h1>
            <div className="text-muted-foreground text-lg">Campaign Overview · {project.brand}</div>
          </div>
        </div>
      </section>

      <div className="aspect-[16/9] w-full overflow-hidden bg-surface">
        <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
      </div>

      {/* Body */}
      <section className="container-editorial py-24 grid md:grid-cols-12 gap-12">
        <aside className="md:col-span-4">
          <div className="sticky top-32 space-y-6 text-sm">
            <div>
              <div className="eyebrow mb-2">Brand</div>
              <div>{project.brand}</div>
            </div>
            <div>
              <div className="eyebrow mb-2">Category</div>
              <div>{project.category}</div>
            </div>
            <div>
              <div className="eyebrow mb-2">Campaign Type</div>
              <div>{project.type}</div>
            </div>
            <div>
              <div className="eyebrow mb-2">Year</div>
              <div>2025</div>
            </div>
          </div>
        </aside>

        <div className="md:col-span-8 space-y-16">
          <div>
            <h2 className="font-serif text-3xl mb-4 text-primary">Objective</h2>
            <p className="text-lg text-foreground/85 font-light leading-relaxed">
              {project.brand} approached GoldenMaxMedia to drive mass awareness and high-intent engagement across
              Andhra Pradesh & Telangana within a 30-day window. The brief: own the cultural conversation in-region
              while keeping ad spend efficient.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-3xl mb-4 text-primary">Strategy</h2>
            <p className="text-lg text-foreground/85 font-light leading-relaxed">
              We assembled a layered roster — one celebrity headline voice, four mid-tier creators for cultural
              proof, and a long tail of micro-influencers for community trust — synchronized to a single launch week.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-3xl mb-4 text-primary">Influencers Involved</h2>
            <ul className="text-lg text-foreground/85 font-light space-y-2">
              <li>· Priya Nair (Celebrity Anchor)</li>
              <li>· Aarav Mehta, Rohan Das (Mid-tier voices)</li>
              <li>· 18 vetted micro-creators across AP & TS</li>
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-3xl mb-4 text-primary">Execution</h2>
            <p className="text-lg text-foreground/85 font-light leading-relaxed">
              Concept-to-publish handled end-to-end by our in-house production team: scripts, shoot days, edits,
              caption strategy, scheduled drops, and Meta Ads amplification on the highest-performing creatives.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-3xl mb-8 text-primary">Results</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border">
              {stats.map((s) => (
                <div key={s.label} className="bg-background p-6 text-center">
                  <div className="font-serif text-4xl text-primary mb-2 tabular-nums">{s.value}</div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default CaseStudyPage;
