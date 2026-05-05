import { Link } from "react-router-dom";

const LoginLanding = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <Link to="/" className="font-serif text-3xl text-primary inline-block mb-4">
            GoldenMax<span className="text-foreground">Media</span>
          </Link>
          <h1 className="headline-serif text-5xl mb-4">Choose your <span className="italic text-primary">portal</span></h1>
          <p className="text-muted-foreground">Select how you want to access the platform</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Link
            to="/login/influencer"
            className="group border border-border bg-surface p-10 hover:border-primary transition-all duration-300"
          >
            <div className="text-primary text-4xl font-serif mb-4">01</div>
            <h2 className="font-serif text-3xl mb-4 group-hover:text-primary transition-colors">
              Influencer Portal
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Create your talent profile, get discovered by brands, and manage your campaigns.
            </p>
            <div className="text-[11px] uppercase tracking-[0.2em] text-primary">
              Login as Influencer →
            </div>
          </Link>

          <Link
            to="/login/client"
            className="group border border-border bg-surface p-10 hover:border-primary transition-all duration-300"
          >
            <div className="text-primary text-4xl font-serif mb-4">02</div>
            <h2 className="font-serif text-3xl mb-4 group-hover:text-primary transition-colors">
              Client Portal
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Browse 650+ influencers, book services, and manage your marketing campaigns.
            </p>
            <div className="text-[11px] uppercase tracking-[0.2em] text-primary">
              Login as Client →
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginLanding;
