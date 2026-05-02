import { PageHeader } from "@/components/layout/PageHeader";

const stats = [
  { n: "650+", l: "Influencers Onboarded", d: "A vetted, exclusive network spanning gaming, fashion, lifestyle, and celebrity tiers." },
  { n: "30+", l: "Brands Collaborated", d: "From homegrown D2C brands to national household names — repeat partners year over year." },
  { n: "100+", l: "Campaigns Completed", d: "Scripted, shot, edited, posted, amplified — end-to-end execution that compounds." },
  { n: "Multi-City", l: "Regional Footprint", d: "Strong presence across Hyderabad, Vijayawada, Visakhapatnam, Bengaluru, and beyond." },
];

const AchievementsPage = () => (
  <>
    <PageHeader
      eyebrow="By the Numbers"
      title={<>Our <span className="italic text-primary">Achievements</span></>}
      description="Four years. One mission. Numbers that prove we don't chase trends — we set them."
    />

    <section className="container-editorial pb-32">
      <div className="grid md:grid-cols-2 gap-px bg-border border border-border">
        {stats.map((s) => (
          <div key={s.l} className="bg-background p-10 md:p-14">
            <div className="font-serif text-7xl md:text-8xl text-primary tabular-nums tracking-tight mb-4">
              {s.n}
            </div>
            <div className="text-sm uppercase tracking-[0.25em] text-foreground mb-4">{s.l}</div>
            <p className="text-muted-foreground font-light leading-relaxed">{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  </>
);

export default AchievementsPage;
