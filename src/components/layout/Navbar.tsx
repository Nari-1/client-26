import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const links = [
  { to: "/talent", label: "Talent" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/services", label: "Services" },
  { to: "/achievements", label: "Achievements" },
  { to: "/founder", label: "Founder" },
  { to: "/contact", label: "Contact" },
];

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const dashboardLink = profile?.role === "influencer" ? "/influencer/dashboard" : "/client/dashboard";
  const dashboardLabel = profile?.role === "influencer" ? "My Dashboard" : "My Dashboard";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-background/85 backdrop-blur-lg border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="container-editorial flex items-center justify-between h-20">
        <Link to="/" className="font-serif text-2xl tracking-wide font-medium text-primary">
          GoldenMax<span className="text-foreground">Media</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-10">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-[11px] uppercase tracking-[0.25em] font-medium transition-colors duration-300 ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-6">
          {user ? (
            <>
              <button
                onClick={() => navigate(profile?.role === "influencer" ? "/influencer/dashboard" : "/client/dashboard")}
                className="text-[11px] uppercase tracking-[0.25em] font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {profile?.name ?? "Dashboard"}
              </button>
              <button
                onClick={handleLogout}
                className="text-[11px] uppercase tracking-[0.25em] font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="text-[11px] uppercase tracking-[0.25em] font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Login
            </Link>
          )}
          {profile?.role !== "influencer" && (
            <Link
              to="/talent"
              className="bg-primary text-primary-foreground px-6 py-3 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors duration-500"
            >
              Hire Talent
            </Link>
          )}
        </div>

        <button
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden text-foreground p-2"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-lg">
          <nav className="container-editorial flex flex-col py-6 gap-4">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `text-sm uppercase tracking-[0.2em] font-medium py-2 ${
                    isActive ? "text-primary" : "text-foreground"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <button
                  onClick={() => navigate(profile?.role === "influencer" ? "/influencer/dashboard" : "/client/dashboard")}
                  className="text-left text-sm uppercase tracking-[0.2em] py-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  {profile?.name ?? "Dashboard"}
                </button>
                <button onClick={handleLogout} className="text-left text-sm uppercase tracking-[0.2em] py-2 text-muted-foreground">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="text-sm uppercase tracking-[0.2em] py-2 text-muted-foreground">
                Login / Register
              </Link>
            )}
            <Link
              to="/talent"
              className="mt-2 bg-primary text-primary-foreground px-6 py-4 text-xs uppercase tracking-[0.2em] font-semibold text-center"
            >
              Hire Talent
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
