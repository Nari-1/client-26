import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { services } from "@/data/site";

const ServicesPage = () => (
  <>
    <PageHeader
      eyebrow="Services"
      title={<>Our <span className="italic text-primary">Services</span></>}
      description="A full suite of capabilities to launch, scale, and amplify your brand across digital and on-ground channels."
    />

    <section className="container-editorial pb-20">
      <div className="border-t border-border">
        {services.map((s, i) => (
          <div
            key={s.title}
            className="grid grid-cols-12 gap-6 border-b border-border py-10 md:py-14 group hover:bg-surface transition-colors duration-500 px-2 md:px-6"
          >
            <div className="col-span-2 md:col-span-1 font-serif text-primary text-xl md:text-2xl tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className="col-span-10 md:col-span-5">
              <h3 className="font-serif text-2xl md:text-4xl">{s.title}</h3>
            </div>
            <div className="col-span-12 md:col-span-6">
              <p className="text-muted-foreground text-base md:text-lg font-light leading-relaxed">
                {s.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>

    <section className="container-editorial pb-32 text-center">
      <Link
        to="/contact"
        className="inline-block bg-primary text-primary-foreground px-12 py-6 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors duration-500"
      >
        Start Your Project
      </Link>
    </section>
  </>
);

export default ServicesPage;
