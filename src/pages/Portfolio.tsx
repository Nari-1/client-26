import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { projects } from "@/data/site";

const PortfolioPage = () => (
  <>
    <PageHeader
      eyebrow="Portfolio"
      title={<>Our work <span className="italic text-primary">speaks for itself.</span></>}
      description="Explore our portfolio of successful campaigns, influencer collaborations, and brand promotions."
    />

    <section className="container-editorial pb-32">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {projects.concat(projects).map((p, idx) => (
          <Link
            key={`${p.id}-${idx}`}
            to={`/case-study/${p.id}`}
            className="group block"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-surface mb-6">
              <img
                src={p.image}
                alt={p.title}
                loading="lazy"
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
              />
              <div className="absolute top-4 right-4 size-12 bg-primary text-primary-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowUpRight className="size-5" />
              </div>
            </div>
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 md:gap-6">
              <div>
                <div className="text-[11px] uppercase tracking-[0.25em] text-primary mb-2">
                  {p.category} · {p.type}
                </div>
                <h3 className="font-serif text-3xl md:text-4xl mb-2">{p.title}</h3>
                <div className="text-muted-foreground text-sm mb-3">for {p.brand}</div>
                <p className="text-muted-foreground font-light max-w-md">{p.description}</p>
              </div>
              <span className="text-xs uppercase tracking-[0.2em] text-primary md:text-muted-foreground md:hover:text-primary pt-1 md:pt-2">
  View Case Study →
</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  </>
);

export default PortfolioPage;
