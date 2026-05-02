import { Link } from "react-router-dom";
import { Instagram, Youtube, Facebook, Mail, Phone, MapPin } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-surface border-t border-border mt-32">
      {/* Final CTA band */}
      <section className="container-editorial py-20 md:py-28 text-center">
        <div className="eyebrow mb-6">Final Call</div>
        <h2 className="headline-serif text-4xl md:text-6xl mb-8 max-w-3xl mx-auto text-balance">
          Ready to take your brand to the <span className="text-primary italic">next level?</span>
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto mb-10 font-light">
          Partner with GoldenMaxMedia today and join 30+ brands already winning the influencer game.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/talent"
            className="bg-primary text-primary-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors duration-500"
          >
            Hire Influencer
          </Link>
          <Link
            to="/contact"
            className="border border-border text-foreground px-10 py-5 text-xs uppercase tracking-[0.2em] font-medium hover:border-primary hover:text-primary transition-colors duration-500"
          >
            Contact Us
          </Link>
        </div>
      </section>

      <div className="border-t border-border">
        <div className="container-editorial py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <Link to="/" className="font-serif text-3xl text-primary">
              GoldenMax<span className="text-foreground">Media</span>
            </Link>
            <p className="text-muted-foreground mt-6 max-w-sm font-light leading-relaxed">
              India's leading influencer & celebrity marketing platform. Curating exceptional partnerships
              across Andhra Pradesh, Telangana, and beyond.
            </p>
            <div className="flex gap-4 mt-8">
              {[Instagram, Youtube, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="eyebrow mb-6">Explore</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/talent" className="hover-gold">Talent Marketplace</Link></li>
              <li><Link to="/portfolio" className="hover-gold">Portfolio</Link></li>
              <li><Link to="/services" className="hover-gold">Services</Link></li>
              <li><Link to="/achievements" className="hover-gold">Achievements</Link></li>
              <li><Link to="/founder" className="hover-gold">The Founder</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="eyebrow mb-6">Contact</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3"><Mail className="size-4 mt-0.5 text-primary" /> support@goldenmaxmedia.com</li>
              <li className="flex items-start gap-3"><Phone className="size-4 mt-0.5 text-primary" /> +91 00000 00000</li>
              <li className="flex items-start gap-3"><MapPin className="size-4 mt-0.5 text-primary" /> Andhra Pradesh, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border">
          <div className="container-editorial py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground uppercase tracking-widest">
            <span>© {new Date().getFullYear()} GoldenMaxMedia. All rights reserved.</span>
            <span>Founded by Prasanth Alas Kalyan</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
