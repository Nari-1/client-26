import { PageHeader } from "@/components/layout/PageHeader";
import { Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";

const ContactPage = () => {
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! We'll be in touch within 24 hours.");
    (e.target as HTMLFormElement).reset();
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={<>Get in <span className="italic text-primary">touch.</span></>}
        description="Have a project in mind? Let's discuss how we can help your brand grow."
      />

      <section className="container-editorial pb-32 grid md:grid-cols-12 gap-12">
        <form onSubmit={onSubmit} className="md:col-span-7 space-y-6">
          <div>
            <label className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
              Full Name
            </label>
            <input
              required
              className="w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none transition-colors"
              placeholder="Your full name"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
                Email
              </label>
              <input
                type="email"
                required
                className="w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none"
                placeholder="you@brand.com"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
                Phone
              </label>
              <input
                className="w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none"
                placeholder="+91"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
              Message
            </label>
            <textarea
              required
              rows={5}
              className="w-full bg-transparent border-b border-border py-4 focus:border-primary outline-none resize-none"
              placeholder="Tell us about your campaign..."
            />
          </div>
          <button
            type="submit"
            className="bg-primary text-primary-foreground px-12 py-5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors"
          >
            Submit
          </button>
        </form>

        <aside className="md:col-span-4 md:col-start-9 space-y-8">
          <div className="eyebrow">Reach us</div>
          {[
            { Icon: Mail, label: "Email", value: "support@goldenmaxmedia.com" },
            { Icon: Phone, label: "Phone", value: "+91 90146 14702" },
            { Icon: MapPin, label: "Location", value: "Andhra Pradesh, India" },
          ].map(({ Icon, label, value }) => (
            <div key={label} className="border-t border-border pt-6">
              <div className="flex items-center gap-3 mb-2">
                <Icon className="size-4 text-primary" />
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
              </div>
              <div className="text-lg">{value}</div>
            </div>
          ))}
        </aside>
      </section>
    </>
  );
};

export default ContactPage;
