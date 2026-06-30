import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown, User } from "lucide-react";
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
  const [dropdown, setDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const role = profile?.role ?? (user?.user_metadata?.role as string) ?? "client";
  const dashboardLink = role === "influencer" ? "/influencer/dashboard" : "/client/dashboard";
  const roleLabel = role === "influencer" ? "Influencer" : "Client";
  const initials = profile?.name ? profile.name.charAt(0).toUpperCase() : "U";

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    setDropdown(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? "bg-background/85 backdrop-blur-lg border-b border-border" : "bg-transparent"
    }`}>
      <div className="container-editorial flex items-center justify-between h-20">
        <Link to="/" className="font-serif text-2xl tracking-wide font-medium text-primary">
          GoldenMax<span className="text-foreground">Media</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-10">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) =>
                `text-[11px] uppercase tracking-[0.25em] font-medium transition-colors duration-300 ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`
              }>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-6">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button onClick={() => setDropdown((v) => !v)} className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-serif text-sm font-semibold">
                  {initials}
                </div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">
                  {profile?.name ?? "Account"}
                </span>
                <ChevronDown className={`size-3 text-muted-foreground transition-transform ${dropdown ? "rotate-180" : ""}`} />
              </button>

              {dropdown && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-surface border border-border shadow-elegant z-50">
                  <div className="px-4 py-3 border-b border-border">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{roleLabel}</div>
                    <div className="text-sm font-medium text-foreground truncate">{profile?.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                  </div>
                  <div className="py-1">
                    <div className="px-4 py-2">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Your account</div>
                      <div className="text-sm font-medium text-foreground truncate">{profile?.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                    </div>

                    <button
                      onClick={() => { setDropdown(false); navigate("/client/details"); }}
                      className="w-full text-left px-4 py-3 text-[11px] uppercase tracking-[0.2em] text-foreground hover:text-primary hover:bg-background transition-colors flex items-center gap-2"
                    >
                      <User className="size-3" />
                      Your details
                    </button>

                    <div className="px-4 pt-1 pb-2">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Your hired talents</div>
                      <div className="grid gap-1">
                        <button
                          onClick={() => { setDropdown(false); navigate("/client/dashboard"); }}
                          className="w-full text-left px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-foreground hover:text-primary hover:bg-background transition-colors"
                        >
                          Active
                        </button>
                        <button
                          onClick={() => { setDropdown(false); navigate("/client/dashboard"); }}
                          className="w-full text-left px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-foreground hover:text-primary hover:bg-background transition-colors"
                        >
                          Confirmed
                        </button>
                        <button
                          onClick={() => { setDropdown(false); navigate("/client/dashboard"); }}
                          className="w-full text-left px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-foreground hover:text-primary hover:bg-background transition-colors"
                        >
                          Not approved
                        </button>
                        <button
                          onClick={() => { setDropdown(false); navigate(dashboardLink); }}
                          className="w-full text-left px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-foreground hover:text-primary hover:bg-background transition-colors"
                        >
                          Dashboard
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-red-400 hover:bg-background transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="text-[11px] uppercase tracking-[0.25em] font-medium text-muted-foreground hover:text-foreground transition-colors">
              Login
            </Link>
          )}
          {role !== "influencer" && (
            <Link to="/talent" className="bg-primary text-primary-foreground px-6 py-3 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-white transition-colors duration-500">
              Hire Talent
            </Link>
          )}
        </div>

        <button aria-label="Menu" onClick={() => setOpen((v) => !v)} className="lg:hidden text-foreground p-2">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-lg">
          <nav className="container-editorial flex flex-col py-6 gap-4">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to}
                className={({ isActive }) =>
                  `text-sm uppercase tracking-[0.2em] font-medium py-2 ${isActive ? "text-primary" : "text-foreground"}`
                }>
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <div className="flex items-center gap-3 py-2 border-t border-border mt-2 pt-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-serif text-sm">
                    {initials}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{profile?.name}</div>
                    <div className="text-xs text-muted-foreground">{roleLabel}</div>
                  </div>
                </div>
                <button
                  onClick={() => { setOpen(false); navigate(dashboardLink); }}
                  className="text-left text-sm uppercase tracking-[0.2em] py-2 text-muted-foreground hover:text-primary transition-colors">
                  My Dashboard
                </button>
                <button onClick={handleLogout} className="text-left text-sm uppercase tracking-[0.2em] py-2 text-red-400">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="text-sm uppercase tracking-[0.2em] py-2 text-muted-foreground">
                Login / Register
              </Link>
            )}
            {role !== "influencer" && (
              <Link to="/talent" className="mt-2 bg-primary text-primary-foreground px-6 py-4 text-xs uppercase tracking-[0.2em] font-semibold text-center">
                Hire Talent
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
