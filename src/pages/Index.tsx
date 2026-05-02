import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-talent.jpg";
import { services, projects } from "@/data/site";

const Index = () => {
  return (
    <>
      {/* HERO */}
      <section className="relative">
        <div className="container-editorial pt-12 md:pt-20 pb-20">
          <div className="text-center flex flex-col items-center">
            <div className="eyebrow mb-8 animate-fade-in">Premier Talent Representation</div>
            <h1 className="headline-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-balance mb-8 max-w-[18ch] animate-fade-up">
              India's Leading <span className="text-primary italic">Influencer & Celebrity</span> Marketing Platform.
            </h1>
            <p className="text-muted-foreground text-base md:text-xl max-w-[55ch] font-light leading-relaxed mb-12">
              Hire top influencers, celebrities, photographers, and creative professionals to grow your brand
              with powerful digital marketing strategies.
            </p>

            <div className="flex flex-col items-center gap-6 w-full">
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4 w-full sm:w-auto">
                <Link
                  to="/talent"
                  className="bg-primary text-primary-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors duration-500"
                >
                  Hire Talent
                </Link>
                <Link
                  to="/portfolio"
                  className="border border-border text-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-medium hover:border-primary hover:text-primary transition-colors duration-500"
                >
                  Explore Portfolio
                </Link>
              </div>
              <Link
                to="/login"
                className="text-muted-foreground text-xs uppercase tracking-[0.25em] hover:text-primary transition-colors underline decoration-border underline-offset-8 mt-2"
              >
                Become a Creator
              </Link>
            </div>
          </div>
        </div>

        {/* Cinematic image strip */}
        <div className="relative w-full h-64 md:h-96 overflow-hidden bg-surface">
          <img
            src={heroImage}
            alt="GoldenMaxMedia talent in studio"
            className="w-full h-full object-cover grayscale opacity-60 contrast-125"
            width={1920}
            height={800}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/40 to-background" />
        </div>

        {/* Stats */}
        <div className="border-t border-border bg-background relative z-10">
          <div className="container-editorial">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-border">
              {[
                { n: "650+", l: "Influencers Network" },
                { n: "30+", l: "Brands Collaborated" },
                { n: "100+", l: "Campaigns Executed" },
                { n: "AP & TS", l: "Regional Powerhouse" },
              ].map((s, i) => (
                <div key={i} className="py-10 md:py-14 flex flex-col items-center text-center px-4">
                  <div className="font-serif text-5xl md:text-6xl text-primary tabular-nums tracking-tight mb-2">
                    {s.n}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground font-medium">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SHORT */}
      <section className="container-editorial py-24 md:py-32">
        <div className="grid md:grid-cols-12 gap-12 items-end">
          <div className="md:col-span-4">
            <div className="eyebrow mb-6">About</div>
            <h2 className="headline-serif text-4xl md:text-5xl">A full-service platform.</h2>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <p className="text-lg md:text-2xl font-light text-foreground/90 leading-relaxed">
              GoldenMaxMedia is a full-service influencer and digital marketing platform connecting brands with
              creators, celebrities, and production professionals. From social media campaigns to full-scale
              brand promotions, <span className="text-primary">we deliver results that matter.</span>
            </p>
          </div>
        </div>
      </section>

      {/* FEATURED SERVICES */}
      <section className="border-t border-border bg-surface">
        <div className="container-editorial py-24 md:py-32">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div>
              <div className="eyebrow mb-6">Featured Services</div>
              <h2 className="headline-serif text-4xl md:text-5xl max-w-xl">Capabilities, end to end.</h2>
            </div>
            <Link
              to="/services"
              className="text-xs uppercase tracking-[0.2em] text-primary inline-flex items-center gap-2 group"
            >
              View All Services <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {services.map((s, i) => (
              <div
                key={s.title}
                className="bg-surface p-8 md:p-10 group hover:bg-background transition-colors duration-500"
              >
                <div className="font-serif text-primary text-2xl mb-6 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-xl font-medium mb-3">{s.title}</h3>
                <p className="text-muted-foreground text-sm font-light leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PORTFOLIO */}
      <section className="container-editorial py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <div className="eyebrow mb-6">Featured Portfolio</div>
            <h2 className="headline-serif text-4xl md:text-5xl max-w-xl">
              Work that <span className="italic text-primary">moves markets</span>.
            </h2>
          </div>
          <Link
            to="/portfolio"
            className="text-xs uppercase tracking-[0.2em] text-primary inline-flex items-center gap-2 group"
          >
            View Portfolio <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projects.map((p) => (
            <Link
              key={p.id}
              to={`/case-study/${p.id}`}
              className="group block"
            >
              <div className="aspect-[4/5] overflow-hidden bg-surface mb-5">
                <img
                  src={p.image}
                  alt={p.title}
                  loading="lazy"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                />
              </div>
              <div className="text-[11px] uppercase tracking-[0.25em] text-primary mb-2">{p.category}</div>
              <h3 className="font-serif text-2xl mb-1">{p.title}</h3>
              <div className="text-muted-foreground text-sm">{p.brand}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* MID CTA */}
      <section className="border-y border-border bg-surface">
        <div className="container-editorial py-20 md:py-28 text-center">
          <h2 className="headline-serif text-4xl md:text-6xl text-balance mb-8 max-w-3xl mx-auto">
            Ready to grow your brand with the right <span className="text-primary italic">influencers?</span>
          </h2>
          <Link
            to="/contact"
            className="inline-block bg-primary text-primary-foreground px-12 py-6 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors duration-500"
          >
            Start Your Campaign
          </Link>
        </div>
      </section>
    </>
  );
};

export default Index;
