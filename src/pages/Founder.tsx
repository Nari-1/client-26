import { Link } from "react-router-dom";
import founderImg from "@/assets/founder.jpg";

const FounderPage = () => {
  const expertise = [
    "Influencer Marketing",
    "Social Media Marketing",
    "Ad Campaign Management",
    "Content Strategy",
    "Brand Promotions",
  ];

  return (
    <section className="container-editorial pt-24 pb-32">
      <div className="grid md:grid-cols-12 gap-12 items-start">
        <div className="md:col-span-5">
          <div className="aspect-[4/5] overflow-hidden bg-surface">
            <img
              src={founderImg}
              alt="Prasanth Alas Kalyan, Founder of GoldenMaxMedia"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="md:col-span-7 md:pt-8">
          <div className="eyebrow mb-6">About the Founder</div>
          <h1 className="headline-serif text-5xl md:text-7xl mb-3">Prasanth Alas Kalyan</h1>
          <div className="text-muted-foreground text-sm uppercase tracking-[0.25em] mb-10">Founder · GoldenMaxMedia</div>

          <p className="text-lg md:text-xl text-foreground/90 font-light leading-relaxed mb-6">
            Prasanth Alas Kalyan is the founder of GoldenMaxMedia, with over 4 years of experience in digital
            marketing, influencer marketing, and brand promotions.
          </p>
          <p className="text-base md:text-lg text-muted-foreground font-light leading-relaxed mb-12">
            He has successfully collaborated with 30+ brands and built a network of 650+ influencers across
            Andhra Pradesh and Telangana — making GoldenMaxMedia one of the region's most trusted talent
            partners.
          </p>

          <div className="border-t border-border pt-10">
            <div className="eyebrow mb-6">Expertise</div>
            <ul className="grid sm:grid-cols-2 gap-3">
              {expertise.map((e) => (
                <li key={e} className="flex items-center gap-3 text-foreground/85">
                  <span className="size-1.5 bg-primary block" /> {e}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-border mt-10 pt-10">
            <div className="eyebrow mb-4">Vision</div>
            <p className="font-serif text-2xl md:text-3xl italic text-foreground/90">
              "To build India's most trusted and powerful platform for influencer marketing and digital brand growth."
            </p>
          </div>

          <Link
            to="/contact"
            className="mt-12 inline-block bg-primary text-primary-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors"
          >
            Work with us
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FounderPage;
